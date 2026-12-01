import {
  Content,
  ContentId,
  isContentStatus,
  isContentType,
  MEDIA_PROVIDERS,
  MediaRef,
  type MediaProvider,
} from "../../../domain/content/index.js";
import { Slug } from "../../../domain/shared/index.js";
import { DbRecordError } from "./DbRecordError.js";
import { type ContentRow, type ContentUpsertRow } from "./schema.js";

export function contentToUpsertRow(content: Content): ContentUpsertRow {
  const snapshot = content.toSnapshot();
  const mediaRef = snapshot.mediaRef;

  return {
    id: snapshot.id,
    type: snapshot.type,
    slug: snapshot.slug,
    title: snapshot.title,
    summary: snapshot.summary ?? null,
    body: snapshot.body ?? null,
    media_provider: mediaRef?.provider ?? null,
    media_external_url: mediaRef?.externalUrl ?? null,
    media_cover_url: mediaRef?.coverUrl ?? null,
    media_duration_sec: mediaRef?.durationSec ?? null,
    media_show_name: mediaRef?.showName ?? null,
    media_episode_title: mediaRef?.episodeTitle ?? null,
    status: snapshot.status,
    published_at: snapshot.publishedAt?.toISOString() ?? null,
    created_at: snapshot.createdAt.toISOString(),
    updated_at: snapshot.updatedAt.toISOString(),
  };
}

export function contentFromRow(row: ContentRow): Content {
  if (!isContentType(row.type)) {
    throw new DbRecordError(`invalid content type: ${String(row.type)}`);
  }
  if (!isContentStatus(row.status)) {
    throw new DbRecordError(`invalid content status: ${String(row.status)}`);
  }

  return Content.rehydrate({
    id: ContentId.of(row.id),
    type: row.type,
    slug: Slug.of(row.slug),
    title: row.title,
    summary: row.summary ?? undefined,
    body: row.body ?? undefined,
    mediaRef: mediaRefFromRow(row),
    status: row.status,
    publishedAt: optionalDate(row.published_at, "published_at"),
    createdAt: requiredDate(row.created_at, "created_at"),
    updatedAt: requiredDate(row.updated_at, "updated_at"),
  });
}

function mediaRefFromRow(row: ContentRow): MediaRef | undefined {
  if (row.media_provider === null && row.media_external_url === null) {
    return undefined;
  }
  if (row.media_provider === null || row.media_external_url === null) {
    throw new DbRecordError(
      "media_provider and media_external_url must be stored together",
    );
  }
  const provider = parseMediaProvider(row.media_provider);
  return MediaRef.of({
    provider,
    externalUrl: row.media_external_url,
    coverUrl: row.media_cover_url ?? undefined,
    durationSec: row.media_duration_sec ?? undefined,
    showName: row.media_show_name ?? undefined,
    episodeTitle: row.media_episode_title ?? undefined,
  });
}

function parseMediaProvider(provider: string): MediaProvider {
  if (!(MEDIA_PROVIDERS as readonly string[]).includes(provider)) {
    throw new DbRecordError(`invalid media provider: ${provider}`);
  }
  return provider as MediaProvider;
}

function optionalDate(value: string | null, column: string): Date | undefined {
  if (value === null) return undefined;
  return requiredDate(value, column);
}

function requiredDate(value: string, column: string): Date {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new DbRecordError(`invalid ${column} timestamp`);
  }
  return date;
}
