import { NextRequest, NextResponse } from "next/server";
import { requireAdminAuth } from "@/lib/adminAuth";
import { createSupabasePublicClient, isSupabaseConfigured } from "@/lib/supabase";
import type { ProductCategory } from "@/lib/types";

const VALID_CHANNELS = new Set(["zalo", "messenger", "instagram", "email"]);
const VALID_CATEGORIES = new Set<ProductCategory>([
  "bags",
  "flowers",
  "amigurumi",
  "accessories",
  "custom",
]);
const VALID_SAMPLE_STATUS = new Set(["new", "reviewed", "quoted", "done"]);

export async function GET(req: NextRequest) {
  const auth = await requireAdminAuth(req);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await auth.client
    .from("crochet_samples")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json({ error: error.message, samples: [], source: "remote" }, { status: 500 });
  }

  return NextResponse.json({ samples: data ?? [], source: "remote" });
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const customerName = String(body.customer_name ?? "").trim();
  const contactChannel = String(body.contact_channel ?? "zalo").trim();
  const contactValue = String(body.contact_value ?? "").trim();
  const sampleTitle = String(body.sample_title ?? "").trim();
  const category = String(body.category ?? "custom").trim() as ProductCategory;
  const preferredColors = String(body.preferred_colors ?? "").trim();
  const referenceUrl = String(body.reference_url ?? "").trim() || null;
  const notes = String(body.notes ?? "").trim();
  const productCode = body.product_code ? String(body.product_code).trim() : null;

  if (!customerName || !contactValue || !sampleTitle) {
    return NextResponse.json(
      { error: "customer_name, contact_value, and sample_title are required" },
      { status: 400 }
    );
  }
  if (!VALID_CHANNELS.has(contactChannel)) {
    return NextResponse.json({ error: "Invalid contact channel" }, { status: 400 });
  }
  if (!VALID_CATEGORIES.has(category)) {
    return NextResponse.json({ error: "Invalid category" }, { status: 400 });
  }

  const payload = {
    customer_name: customerName,
    contact_channel: contactChannel,
    contact_value: contactValue,
    sample_title: sampleTitle,
    category,
    preferred_colors: preferredColors,
    reference_url: referenceUrl,
    notes,
    product_code: productCode,
    status: "new" as const,
  };

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
  }

  const client = createSupabasePublicClient();
  if (!client) {
    return NextResponse.json({ error: "Service unavailable" }, { status: 500 });
  }

  const { data, error } = await client
    .from("crochet_samples")
    .insert(payload)
    .select("id, created_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ source: "remote", sample: { ...payload, ...data } }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminAuth(req);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const id = String(body.id ?? "").trim();
  const status = String(body.status ?? "").trim();
  if (!id || !VALID_SAMPLE_STATUS.has(status)) {
    return NextResponse.json({ error: "Valid id and status are required" }, { status: 400 });
  }

  const { data, error } = await auth.client
    .from("crochet_samples")
    .update({ status })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ source: "remote", sample: data });
}
