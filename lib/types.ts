export type Locale = "vi" | "en";

export type ProductCategory =
  | "bags"
  | "flowers"
  | "amigurumi"
  | "accessories"
  | "custom";

export type ProductStatus =
  | "in_stock"
  | "made_to_order"
  | "custom_only"
  | "sold_out";

export interface CrochetProduct {
  id: string;
  slug: string;
  code: string;
  category: ProductCategory;
  status: ProductStatus;
  title_vi: string;
  title_en: string;
  summary_vi: string;
  summary_en: string;
  description_vi: string;
  description_en: string;
  price_vnd: number | null;
  price_note_vi?: string | null;
  price_note_en?: string | null;
  image_url: string;
  gallery_urls?: string[] | null;
  material_vi: string;
  material_en: string;
  size_vi: string;
  size_en: string;
  lead_time_vi: string;
  lead_time_en: string;
  colors: string[];
  featured: boolean;
  sort_order: number;
  created_at?: string;
}

export interface CrochetSampleRequest {
  id?: string;
  product_id?: string | null;
  product_code?: string | null;
  customer_name: string;
  contact_channel: "zalo" | "messenger" | "instagram" | "email";
  contact_value: string;
  sample_title: string;
  category: ProductCategory;
  preferred_colors: string;
  reference_url?: string | null;
  notes: string;
  status?: "new" | "reviewed" | "quoted" | "done";
  created_at?: string;
}
