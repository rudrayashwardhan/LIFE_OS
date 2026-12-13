import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

function getSafeRedirectPath(rawNext: string | null): string {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return "/";
  }
  return rawNext;
}

/**
 * Handles PKCE code exchange callbacks and redirects safely inside LIFE OS.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const next = getSafeRedirectPath(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const targetUrl = request.nextUrl.clone();
      targetUrl.pathname = next;
      targetUrl.search = "";
      return NextResponse.redirect(targetUrl);
    }
  }

  const errorUrl = request.nextUrl.clone();
  errorUrl.pathname = "/login";
  errorUrl.search = "";
  errorUrl.searchParams.set(
    "error",
    "Unable to complete authentication callback. Please sign in again."
  );
  return NextResponse.redirect(errorUrl);
}
