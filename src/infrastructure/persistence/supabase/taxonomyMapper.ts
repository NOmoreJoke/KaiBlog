import {
  Category,
  CategoryId,
  Tag,
  TagId,
  TaxonomyName,
} from "../../../domain/taxonomy/index.js";
import { Slug } from "../../../domain/shared/index.js";
import { DbRecordError } from "./DbRecordError.js";
import {
  type CategoryRow,
  type CategoryUpsertRow,
  type TagRow,
  type TagUpsertRow,
} from "./schema.js";

export function categoryToUpsertRow(category: Category): CategoryUpsertRow {
  const snapshot = category.toSnapshot();
  return {
    id: snapshot.id,
    name: snapshot.name,
    slug: snapshot.slug,
    created_at: snapshot.createdAt.toISOString(),
    updated_at: snapshot.updatedAt.toISOString(),
  };
}

export function categoryFromRow(row: CategoryRow): Category {
  return Category.rehydrate({
    id: CategoryId.of(row.id),
    name: TaxonomyName.of(row.name),
    slug: Slug.of(row.slug),
    createdAt: requiredDate(row.created_at, "created_at"),
    updatedAt: requiredDate(row.updated_at, "updated_at"),
  });
}

export function tagToUpsertRow(tag: Tag): TagUpsertRow {
  const snapshot = tag.toSnapshot();
  return {
    id: snapshot.id,
    name: snapshot.name,
    slug: snapshot.slug,
    created_at: snapshot.createdAt.toISOString(),
    updated_at: snapshot.updatedAt.toISOString(),
  };
}

export function tagFromRow(row: TagRow): Tag {
  return Tag.rehydrate({
    id: TagId.of(row.id),
    name: TaxonomyName.of(row.name),
    slug: Slug.of(row.slug),
    createdAt: requiredDate(row.created_at, "created_at"),
    updatedAt: requiredDate(row.updated_at, "updated_at"),
  });
}

function requiredDate(value: string, column: string): Date {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new DbRecordError(`invalid ${column} timestamp`);
  }
  return date;
}
