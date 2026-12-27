import { unstable_noStore as noStore } from "next/cache";
import { createSupabasePublicClient } from "./supabase";
import type { CrochetProduct } from "./types";

export interface CatalogResult {
  products: CrochetProduct[];
  source: "remote" | "error";
  error?: string;
}

export async function getCatalogProducts(): Promise<CatalogResult> {
  noStore();
  const client = createSupabasePublicClient();
  if (!client) {
    return { products: [], source: "error", error: "Database unavailable" };
  }

  try {
    const { data, error } = await client
      .from("crochet_products")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data) {
      return {
        products: [],
        source: "error",
        error: error?.message || "Failed to load products",
      };
    }

    return { products: data as CrochetProduct[], source: "remote" };
  } catch (err) {
    return {
      products: [],
      source: "error",
      error: err instanceof Error ? err.message : "Failed to load products",
    };
  }
}
