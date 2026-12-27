import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabasePublicKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabasePublicKey);
}

/**
 * Public client for reading catalog and submitting sample requests (respects RLS).
 */
export function createSupabasePublicClient(): SupabaseClient | null {
  if (!supabaseUrl || !supabasePublicKey) return null;
  return createClient(supabaseUrl, supabasePublicKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * Server-only admin client if SUPABASE_SERVICE_ROLE_KEY is provided.
 * Falls back to public publishable/anon key when service key is absent.
 */
export function createSupabaseServerClient(): SupabaseClient | null {
  if (!supabaseUrl) return null;
  const key = supabaseServiceRoleKey || supabasePublicKey;
  if (!key) return null;
  return createClient(supabaseUrl, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * Browser-safe client (used optionally on /studio for auth & uploads).
 */
let browserClient: SupabaseClient | null = null;
export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (typeof window === "undefined") return null;
  if (!supabaseUrl || !supabasePublicKey) return null;
  if (!browserClient) {
    browserClient = createClient(supabaseUrl, supabasePublicKey);
  }
  return browserClient;
}
