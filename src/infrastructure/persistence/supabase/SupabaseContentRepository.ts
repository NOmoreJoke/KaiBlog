import { type SupabaseClient } from "@supabase/supabase-js";
import type {
  Content,
  ContentId,
  ContentListFilter,
  ContentRepository,
} from "../../../domain/content/index.js";
import { type Slug } from "../../../domain/shared/index.js";
import { contentFromRow, contentToUpsertRow } from "./contentMapper.js";
import { type ContentRow } from "./schema.js";

export class SupabaseContentRepository implements ContentRepository {
  constructor(private readonly client: SupabaseClient) {}

  async findById(id: ContentId): Promise<Content | null> {
    const { data, error } = await this.client
      .from("contents")
      .select("*")
      .eq("id", id.value)
      .maybeSingle();

    if (error)
      throw new Error(`Failed to find content by id: ${error.message}`);
    return data ? contentFromRow(data as ContentRow) : null;
  }

  async findBySlug(slug: Slug): Promise<Content | null> {
    const { data, error } = await this.client
      .from("contents")
      .select("*")
      .eq("slug", slug.value)
      .maybeSingle();

    if (error)
      throw new Error(`Failed to find content by slug: ${error.message}`);
    return data ? contentFromRow(data as ContentRow) : null;
  }

  async listPublished(
    filter: ContentListFilter = {},
  ): Promise<readonly Content[]> {
    let query = this.client.from("contents").select("*");

    if (filter.type) {
      query = query.eq("type", filter.type);
    }
    query = query.eq("status", filter.status ?? "PUBLIC");
    if (filter.cursor) {
      query = query.lt("published_at", filter.cursor);
    }

    const { data, error } = await query
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("id", { ascending: true })
      .limit(filter.limit ?? 20);

    if (error)
      throw new Error(`Failed to list published content: ${error.message}`);
    return (data as ContentRow[]).map(contentFromRow);
  }

  async save(content: Content): Promise<void> {
    const { error } = await this.client
      .from("contents")
      .upsert(contentToUpsertRow(content), { onConflict: "id" });

    if (error) throw new Error(`Failed to save content: ${error.message}`);
  }

  async delete(id: ContentId): Promise<void> {
    const { error } = await this.client
      .from("contents")
      .delete()
      .eq("id", id.value);

    if (error) throw new Error(`Failed to delete content: ${error.message}`);
  }
}
