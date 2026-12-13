"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
import { formatAuthError } from "@/lib/supabase/authErrors";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const origin = window.location.origin;

      const { error } = await supabase.auth.resetPasswordForEmail(
        trimmedEmail,
        {
          redirectTo: `${origin}/auth/confirm?next=/reset-password`,
        }
      );

      if (error) {
        setErrorMessage(
          formatAuthError(
            error,
            "Unable to send a reset email right now. Please try again shortly."
          )
        );
        return;
      }

      setSubmitted(true);
    } catch {
      setErrorMessage(
        "Unable to send a reset email right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCardShell
      title="Reset your password"
      subtitle="Enter your email and we'll send a recovery link"
      footer={
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 font-medium text-[#B96F56] transition-colors hover:text-[#A45D46] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Sign in
        </Link>
      }
    >
      {submitted ? (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#C9DBC7] bg-[#EDF4EC] text-[#456848]">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-editorial text-lg font-medium text-[#413A35]">
              Recovery link requested
            </h2>
            <p className="text-xs leading-relaxed text-[#8D7D72]">
              If an account exists for{" "}
              <span className="font-medium text-[#413A35]">
                {email.trim().toLowerCase()}
              </span>
              , you will receive a password reset link shortly.
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex w-full items-center justify-center rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-4 py-2.5 text-xs font-medium text-[#413A35] transition-colors hover:bg-[#F4D9C9]/50"
          >
            Return to Sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {errorMessage ? (
            <div
              role="alert"
              className="rounded-lg border border-[#E7C4BC] bg-[#F9EAE6] px-3.5 py-2.5 text-xs text-[#9B4133]"
            >
              {errorMessage}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="forgot-email"
              className="block text-xs font-medium text-[#413A35]"
            >
              Account email
            </label>
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@university.edu"
              className="mt-1.5 w-full rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 px-3.5 py-2.5 text-sm text-[#413A35] placeholder:text-[#A5968A] focus:border-[#B96F56] focus:bg-[#FCF9F4] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#B96F56] px-4 py-2.5 text-sm font-medium text-[#FCF9F4] transition-colors hover:bg-[#A45D46] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending link...
              </>
            ) : (
              <>
                <Mail className="h-4 w-4" />
                Send recovery link
              </>
            )}
          </button>
        </form>
      )}
    </AuthCardShell>
  );
}
