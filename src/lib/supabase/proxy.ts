import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";
import { getSupabaseEnv } from "./env";

const PUBLIC_AUTH_ROUTES = ["/login", "/signup", "/forgot-password"];

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_AUTH_ROUTES.some((route) => pathname === route)) {
    return true;
  }
  if (pathname.startsWith("/auth/")) {
    return true;
  }
  if (pathname === "/api/supabase/health") {
    return true;
  }
  // Allow /reset-password when arriving via recovery link or already authenticated
  if (pathname === "/reset-password") {
    return true;
  }
  return false;
}

function copyCookies(source: NextResponse, target: NextResponse): NextResponse {
  source.cookies.getAll().forEach((cookie) => {
    target.cookies.set(cookie.name, cookie.value, cookie);
  });
  return target;
}

/**
 * Refreshes the user's Supabase Auth session on incoming requests,
 * protects authenticated LIFE OS dashboard routes, and redirects
 * signed-in users away from login/signup pages.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const { supabaseUrl, supabasePublishableKey } = getSupabaseEnv();

  const supabase = createServerClient<Database>(
    supabaseUrl,
    supabasePublishableKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          supabaseResponse = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  // Verify JWT claims with Supabase SSR (refreshes expired tokens automatically).
  const { data: claimsData } = await supabase.auth.getClaims();
  const isAuthenticated = Boolean(claimsData?.claims?.sub);
  const { pathname, search } = request.nextUrl;

  if (!isAuthenticated && !isPublicPath(pathname)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    if (pathname !== "/") {
      loginUrl.searchParams.set("next", `${pathname}${search}`);
    }
    return copyCookies(supabaseResponse, NextResponse.redirect(loginUrl));
  }

  // Unauthenticated visitors to /reset-password without recovery params go to /forgot-password
  if (
    !isAuthenticated &&
    pathname === "/reset-password" &&
    !request.nextUrl.searchParams.has("code") &&
    !request.nextUrl.searchParams.has("token_hash")
  ) {
    const forgotUrl = request.nextUrl.clone();
    forgotUrl.pathname = "/forgot-password";
    forgotUrl.search = "";
    return copyCookies(supabaseResponse, NextResponse.redirect(forgotUrl));
  }

  if (
    isAuthenticated &&
    PUBLIC_AUTH_ROUTES.some((route) => pathname === route)
  ) {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = "/";
    dashboardUrl.search = "";
    return copyCookies(supabaseResponse, NextResponse.redirect(dashboardUrl));
  }

  return supabaseResponse;
}
