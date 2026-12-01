import { describe, expect, it } from "vitest";
import { Content, ContentId, MediaRef } from "../../../domain/content/index.js";
import { Slug } from "../../../domain/shared/index.js";
import { DbRecordError } from "./DbRecordError.js";
import { contentFromRow, contentToUpsertRow } from "./contentMapper.js";
import { type ContentRow } from "./schema.js";

const ID = "11111111-1111-4111-8111-111111111111";
const NOW = new Date("2026-05-02T00:00:00Z");
const LATER = new Date("2026-05-03T00:00:00Z");

describe("content persistence mapper", () => {
  it("round-trips ARTICLE content through a Supabase row", () => {
    const content = Content.draft({
      id: ContentId.of(ID),
      type: "ARTICLE",
      slug: Slug.of("hello-world"),
      title: "Hello",
      summary: "Short summary",
      body: "Body",
      now: NOW,
    });
    content.publish(LATER);

    const row = contentToUpsertRow(content);
    expect(row).toMatchObject({
      id: ID,
      type: "ARTICLE",
      slug: "hello-world",
      media_provider: null,
      status: "PUBLIC",
      published_at: LATER.toISOString(),
    });

    expect(contentFromRow(row).toSnapshot()).toEqual(content.toSnapshot());
  });

  it("round-trips MEDIA_EMBED content with media columns", () => {
    const mediaRef = MediaRef.of({
      provider: "youtube",
      externalUrl: "https://www.youtube.com/watch?v=abc",
      coverUrl: "https://cdn.example.com/cover.jpg",
      durationSec: 120,
      showName: "Channel",
      episodeTitle: "Episode",
    });
    const content = Content.draft({
      id: ContentId.of(ID),
      type: "MEDIA_EMBED",
      slug: Slug.of("episode-one"),
      title: "Episode",
      mediaRef,
      now: NOW,
    });

    const row = contentToUpsertRow(content);
    expect(row.media_provider).toBe("youtube");
    expect(row.media_external_url).toBe("https://www.youtube.com/watch?v=abc");
    expect(row.media_duration_sec).toBe(120);
    expect(contentFromRow(row).mediaRef?.provider).toBe("youtube");
  });

  it("rejects a row with incomplete media columns", () => {
    const row: ContentRow = {
      id: ID,
      type: "MEDIA_EMBED",
      slug: "episode-one",
      title: "Episode",
      summary: null,
      body: null,
      media_provider: "youtube",
      media_external_url: null,
      media_cover_url: null,
      media_duration_sec: null,
      media_show_name: null,
      media_episode_title: null,
      status: "DRAFT",
      published_at: null,
      created_at: NOW.toISOString(),
      updated_at: NOW.toISOString(),
    };

    expect(() => contentFromRow(row)).toThrow(DbRecordError);
  });

  it("rejects a row with an invalid timestamp", () => {
    const row: ContentRow = {
      id: ID,
      type: "ARTICLE",
      slug: "hello-world",
      title: "Hello",
      summary: null,
      body: "Body",
      media_provider: null,
      media_external_url: null,
      media_cover_url: null,
      media_duration_sec: null,
      media_show_name: null,
      media_episode_title: null,
      status: "DRAFT",
      published_at: null,
      created_at: "not-a-date",
      updated_at: NOW.toISOString(),
    };

    expect(() => contentFromRow(row)).toThrow(DbRecordError);
  });

  it("rejects a row with an unsupported content type", () => {
    const row = {
      id: ID,
      type: "UNKNOWN",
      slug: "hello-world",
      title: "Hello",
      summary: null,
      body: "Body",
      media_provider: null,
      media_external_url: null,
      media_cover_url: null,
      media_duration_sec: null,
      media_show_name: null,
      media_episode_title: null,
      status: "DRAFT",
      published_at: null,
      created_at: NOW.toISOString(),
      updated_at: NOW.toISOString(),
    } as unknown as ContentRow;

    expect(() => contentFromRow(row)).toThrow(DbRecordError);
  });
});
