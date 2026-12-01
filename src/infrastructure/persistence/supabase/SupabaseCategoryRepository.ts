import { type SupabaseClient } from "@supabase/supabase-js";
import type {
  Category,
  CategoryId,
  CategoryRepository,
} from "../../../domain/taxonomy/index.js";
import { type Slug } from "../../../domain/shared/index.js";
import { categoryFromRow, categoryToUpsertRow } from "./taxonomyMapper.js";
import { type CategoryRow } from "./schema.js";

export class SupabaseCategoryRepository implements CategoryRepository {
  constructor(private readonly client: SupabaseClient) {}

  async findById(id: CategoryId): Promise<Category | null> {
    const { data, error } = await this.client
      .from("categories")
      .select("*")
      .eq("id", id.value)
      .maybeSingle();

    if (error)
      throw new Error(`Failed to find category by id: ${error.message}`);
    return data ? categoryFromRow(data as CategoryRow) : null;
  }

  async findBySlug(slug: Slug): Promise<Category | null> {
    const { data, error } = await this.client
      .from("categories")
      .select("*")
      .eq("slug", slug.value)
      .maybeSingle();

    if (error)
      throw new Error(`Failed to find category by slug: ${error.message}`);
    return data ? categoryFromRow(data as CategoryRow) : null;
  }

  async listAll(): Promise<readonly Category[]> {
    const { data, error } = await this.client
      .from("categories")
      .select("*")
      .order("name", { ascending: true });

    if (error) throw new Error(`Failed to list categories: ${error.message}`);
    return (data as CategoryRow[]).map(categoryFromRow);
  }

  async save(category: Category): Promise<void> {
    const { error } = await this.client
      .from("categories")
      .upsert(categoryToUpsertRow(category), { onConflict: "id" });

    if (error) throw new Error(`Failed to save category: ${error.message}`);
  }

  async delete(id: CategoryId): Promise<void> {
    const { error } = await this.client
      .from("categories")
      .delete()
      .eq("id", id.value);

    if (error) throw new Error(`Failed to delete category: ${error.message}`);
  }
}
