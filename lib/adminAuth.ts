import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabasePublicKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export interface AuthenticatedContext {
  user: User;
  client: SupabaseClient;
}

/**
 * Verifies the Bearer token sent by the signed-in admin client and returns
 * a Supabase client scoped to that authenticated user (so RLS policies apply).
 */
export async function requireAdminAuth(req: NextRequest): Promise<AuthenticatedContext | null> {
  if (!supabaseUrl || !supabasePublicKey) return null;

  const authHeader = req.headers.get("authorization") || "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const token = match?.[1]?.trim();
  if (!token) return null;

  const client = createClient(supabaseUrl, supabasePublicKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  });

  const { data, error } = await client.auth.getUser(token);
  if (error || !data?.user) return null;

  return { user: data.user, client };
}
