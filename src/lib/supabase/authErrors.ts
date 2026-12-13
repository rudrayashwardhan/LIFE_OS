import type { AuthError } from "@supabase/supabase-js";

/**
 * Maps raw Supabase Auth errors into clear, beginner-friendly messages
 * without exposing tokens or internal details.
 */
export function formatAuthError(
  error: Pick<AuthError, "message" | "code" | "status">,
  fallback: string
): string {
  const msg = (error.message ?? "").toLowerCase();
  const code = (error.code ?? "").toLowerCase();

  if (
    code === "over_email_send_rate_limit" ||
    code === "over_request_rate_limit" ||
    error.status === 429 ||
    msg.includes("rate limit")
  ) {
    return "Too many verification emails were requested recently. Supabase's built-in email service limits how many emails can be sent per hour—please wait before trying again, or sign in with an existing account.";
  }

  if (
    code === "email_address_not_authorized" ||
    msg.includes("not authorized")
  ) {
    return "Supabase's built-in email service only delivers to organization team emails during development. Use your team email or configure Custom SMTP in Supabase Auth.";
  }

  if (
    code === "user_already_exists" ||
    msg.includes("already registered") ||
    msg.includes("already exists")
  ) {
    return "An account with this email already exists. Try signing in instead.";
  }

  if (
    code === "email_address_invalid" ||
    (msg.includes("email address") && msg.includes("invalid"))
  ) {
    return "Please enter a valid, deliverable email address.";
  }

  if (code === "weak_password" || msg.includes("password")) {
    return "Please choose a stronger password (at least 8 characters with letters and numbers).";
  }

  return error.message || fallback;
}
