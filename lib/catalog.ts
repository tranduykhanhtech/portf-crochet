import { createSupabasePublicClient } from "./supabase";
import { seedProducts } from "./seedProducts";
import type { CrochetProduct } from "./types";

export interface CatalogResult {
  products: CrochetProduct[];
  source: "remote" | "seed";
}

export async function getCatalogProducts(): Promise<CatalogResult> {
  const client = createSupabasePublicClient();
  if (!client) {
    return { products: seedProducts, source: "seed" };
  }

  try {
    const { data, error } = await client
      .from("crochet_products")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return { products: seedProducts, source: "seed" };
    }

    return { products: data as CrochetProduct[], source: "remote" };
  } catch {
    return { products: seedProducts, source: "seed" };
  }
}
