import { type SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { SupabaseContentRepository } from "./SupabaseContentRepository.js";

interface RecordedFilter {
  op: string;
  column: string;
  value: unknown;
}

// Minimal stand-in for PostgREST's chainable builder: every method returns the
// builder itself, and awaiting it resolves to an empty result set.
function fakeClient(filters: RecordedFilter[]): SupabaseClient {
  const builder: unknown = new Proxy(
    {},
    {
      get(_target, prop) {
        if (prop === "then") {
          return (resolve: (value: unknown) => void) =>
            resolve({ data: [], error: null });
        }
        return (column: string, value?: unknown) => {
          filters.push({ op: String(prop), column, value });
          return builder;
        };
      },
    },
  );
  return { from: () => builder } as unknown as SupabaseClient;
}

function statusFilters(filters: RecordedFilter[]): RecordedFilter[] {
  return filters.filter((f) => f.column === "status");
}

describe("SupabaseContentRepository", () => {
  describe("listPublished", () => {
    it("lists PUBLIC only by default so LINK_ONLY stays unlisted", async () => {
      const filters: RecordedFilter[] = [];
      const repo = new SupabaseContentRepository(fakeClient(filters));

      await repo.listPublished();

      expect(statusFilters(filters)).toEqual([
        { op: "eq", column: "status", value: "PUBLIC" },
      ]);
    });

    it("still honours an explicit status override", async () => {
      const filters: RecordedFilter[] = [];
      const repo = new SupabaseContentRepository(fakeClient(filters));

      await repo.listPublished({ status: "LINK_ONLY" });

      expect(statusFilters(filters)).toEqual([
        { op: "eq", column: "status", value: "LINK_ONLY" },
      ]);
    });
  });
});
