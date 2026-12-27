import { unstable_noStore as noStore } from "next/cache";
import { createSupabasePublicClient } from "./supabase";
import { defaultSiteSettings, mergeSiteSettings, type SiteSettings } from "./defaultSiteSettings";

export interface SiteSettingsResult {
  settings: SiteSettings;
  source: "remote" | "default";
}

export async function getSiteSettings(): Promise<SiteSettingsResult> {
  noStore();
  const client = createSupabasePublicClient();
  if (!client) {
    return { settings: defaultSiteSettings, source: "default" };
  }

  try {
    const { data, error } = await client
      .from("crochet_site_settings")
      .select("value")
      .eq("key", "main")
      .maybeSingle();

    if (error || !data?.value) {
      return { settings: defaultSiteSettings, source: "default" };
    }

    return {
      settings: mergeSiteSettings(data.value as Partial<SiteSettings>),
      source: "remote",
    };
  } catch {
    return { settings: defaultSiteSettings, source: "default" };
  }
}
