import { describe, expect, it } from "vitest";
import { Slug } from "../../../domain/shared/index.js";
import {
  Category,
  CategoryId,
  Tag,
  TagId,
  TaxonomyName,
} from "../../../domain/taxonomy/index.js";
import { DbRecordError } from "./DbRecordError.js";
import {
  categoryFromRow,
  categoryToUpsertRow,
  tagFromRow,
  tagToUpsertRow,
} from "./taxonomyMapper.js";
import { type CategoryRow, type TagRow } from "./schema.js";

const NOW = new Date("2026-05-02T00:00:00Z");

describe("taxonomy persistence mapper", () => {
  it("round-trips Category through a Supabase row", () => {
    const category = Category.create({
      id: CategoryId.of("22222222-2222-4222-8222-222222222222"),
      name: TaxonomyName.of("AI Column"),
      slug: Slug.of("ai-column"),
      now: NOW,
    });

    const row = categoryToUpsertRow(category);
    expect(row).toEqual({
      id: "22222222-2222-4222-8222-222222222222",
      name: "AI Column",
      slug: "ai-column",
      created_at: NOW.toISOString(),
      updated_at: NOW.toISOString(),
    });
    expect(categoryFromRow(row).toSnapshot()).toEqual(category.toSnapshot());
  });

  it("round-trips Tag through a Supabase row", () => {
    const tag = Tag.create({
      id: TagId.of("33333333-3333-4333-8333-333333333333"),
      name: TaxonomyName.of("typescript"),
      slug: Slug.of("typescript"),
      now: NOW,
    });

    expect(tagFromRow(tagToUpsertRow(tag)).toSnapshot()).toEqual(
      tag.toSnapshot(),
    );
  });

  it("rejects Category rows with invalid timestamps", () => {
    const row: CategoryRow = {
      id: "22222222-2222-4222-8222-222222222222",
      name: "AI Column",
      slug: "ai-column",
      created_at: "not-a-date",
      updated_at: NOW.toISOString(),
    };

    expect(() => categoryFromRow(row)).toThrow(DbRecordError);
  });

  it("rejects Tag rows that violate domain invariants", () => {
    const row: TagRow = {
      id: "33333333-3333-4333-8333-333333333333",
      name: "",
      slug: "typescript",
      created_at: NOW.toISOString(),
      updated_at: NOW.toISOString(),
    };

    expect(() => tagFromRow(row)).toThrow();
  });
});
