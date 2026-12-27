import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminAuth } from "@/lib/adminAuth";
import { mergeSiteSettings, type SiteSettings } from "@/lib/defaultSiteSettings";
import { getSiteSettings } from "@/lib/siteSettings";

export async function GET() {
  const result = await getSiteSettings();
  return NextResponse.json(result, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdminAuth(req);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Partial<SiteSettings>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const merged = mergeSiteSettings(body);

  const { data, error } = await auth.client
    .from("crochet_site_settings")
    .upsert(
      {
        key: "main",
        value: merged,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    )
    .select("value, updated_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  revalidatePath("/ctrl-portf");
  return NextResponse.json({
    source: "remote",
    settings: data.value,
    updated_at: data.updated_at,
  });
}
