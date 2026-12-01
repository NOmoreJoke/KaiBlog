import { type SupabaseClient } from "@supabase/supabase-js";
import { type Slug } from "../../../domain/shared/index.js";
import type {
  Tag,
  TagId,
  TagRepository,
} from "../../../domain/taxonomy/index.js";
import { type TagRow } from "./schema.js";
import { tagFromRow, tagToUpsertRow } from "./taxonomyMapper.js";

export class SupabaseTagRepository implements TagRepository {
  constructor(private readonly client: SupabaseClient) {}

  async findById(id: TagId): Promise<Tag | null> {
    const { data, error } = await this.client
      .from("tags")
      .select("*")
      .eq("id", id.value)
      .maybeSingle();

    if (error) throw new Error(`Failed to find tag by id: ${error.message}`);
    return data ? tagFromRow(data as TagRow) : null;
  }

  async findBySlug(slug: Slug): Promise<Tag | null> {
    const { data, error } = await this.client
      .from("tags")
      .select("*")
      .eq("slug", slug.value)
      .maybeSingle();

    if (error) throw new Error(`Failed to find tag by slug: ${error.message}`);
    return data ? tagFromRow(data as TagRow) : null;
  }

  async findManyByIds(ids: readonly TagId[]): Promise<readonly Tag[]> {
    if (ids.length === 0) return [];

    const idValues = ids.map((id) => id.value);
    const { data, error } = await this.client
      .from("tags")
      .select("*")
      .in("id", idValues);

    if (error) throw new Error(`Failed to find tags by ids: ${error.message}`);

    const byId = new Map(
      (data as TagRow[]).map((row) => [row.id, tagFromRow(row)]),
    );
    return idValues.flatMap((id) => {
      const tag = byId.get(id);
      return tag ? [tag] : [];
    });
  }

  async listAll(): Promise<readonly Tag[]> {
    const { data, error } = await this.client
      .from("tags")
      .select("*")
      .order("name", { ascending: true });

    if (error) throw new Error(`Failed to list tags: ${error.message}`);
    return (data as TagRow[]).map(tagFromRow);
  }

  async save(tag: Tag): Promise<void> {
    const { error } = await this.client
      .from("tags")
      .upsert(tagToUpsertRow(tag), { onConflict: "id" });

    if (error) throw new Error(`Failed to save tag: ${error.message}`);
  }

  async delete(id: TagId): Promise<void> {
    const { error } = await this.client
      .from("tags")
      .delete()
      .eq("id", id.value);

    if (error) throw new Error(`Failed to delete tag: ${error.message}`);
  }
}
