/**
 * Reads and validates the public Supabase environment variables from `.env.local`.
 * Only the project URL and publishable key are used here—never secret keys or DB passwords.
 */
export function getSupabaseEnv() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabasePublishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl) {
    throw new Error(
      "Missing environment variable: NEXT_PUBLIC_SUPABASE_URL. Add it to .env.local."
    );
  }

  if (!supabasePublishableKey) {
    throw new Error(
      "Missing environment variable: NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Add it to .env.local."
    );
  }

  return { supabaseUrl, supabasePublishableKey };
}
