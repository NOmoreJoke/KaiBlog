import {
  type ContentStatus,
  type ContentType,
  type MediaProvider,
} from "../../../domain/content/index.js";

export interface ContentRow {
  id: string;
  type: ContentType;
  slug: string;
  title: string;
  summary: string | null;
  body: string | null;
  media_provider: MediaProvider | null;
  media_external_url: string | null;
  media_cover_url: string | null;
  media_duration_sec: number | null;
  media_show_name: string | null;
  media_episode_title: string | null;
  status: ContentStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export type ContentUpsertRow = ContentRow;

export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  created_at: string;
  updated_at: string;
}

export type CategoryUpsertRow = CategoryRow;

export interface TagRow {
  id: string;
  name: string;
  slug: string;
  created_at: string;
  updated_at: string;
}

export type TagUpsertRow = TagRow;
