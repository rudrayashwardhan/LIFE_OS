import { NextResponse } from "next/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

/**
 * Read-only health check to verify the Next.js server can reach Supabase
 * using NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
 * without requiring any database tables or exposing keys.
 */
export async function GET() {
  try {
    const { supabaseUrl, supabasePublishableKey } = getSupabaseEnv();
    const supabase = await createClient();

    const { data: claimsData, error: claimsError } =
      await supabase.auth.getClaims();

    const settingsResponse = await fetch(`${supabaseUrl}/auth/v1/settings`, {
      method: "GET",
      headers: {
        apikey: supabasePublishableKey,
      },
      cache: "no-store",
    });

    const connected = settingsResponse.ok && !claimsError;

    return NextResponse.json(
      {
        ok: connected,
        envConfigured: true,
        ssrClientInitialized: true,
        authEndpointStatus: settingsResponse.status,
        hasActiveSession: Boolean(claimsData?.claims),
        ...(claimsError ? { authCheckError: claimsError.message } : {}),
      },
      { status: connected ? 200 : 502 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown connection error";
    return NextResponse.json(
      {
        ok: false,
        envConfigured: false,
        ssrClientInitialized: false,
        error: message,
      },
      { status: 500 }
    );
  }
}
