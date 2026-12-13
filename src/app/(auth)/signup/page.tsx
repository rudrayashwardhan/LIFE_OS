"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
import { formatAuthError } from "@/lib/supabase/authErrors";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [emailSentTo, setEmailSentTo] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setErrorMessage("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const origin = window.location.origin;

      // Note: The database `handle_new_user()` trigger automatically creates
      // the single `profiles` row using `raw_user_meta_data.full_name`.
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            full_name: trimmedName,
          },
          emailRedirectTo: `${origin}/auth/confirm?next=/onboarding`,
        },
      });

      if (error) {
        setErrorMessage(
          formatAuthError(
            error,
            "Unable to create your account right now. Please try again."
          )
        );
        return;
      }

      if (data.session) {
        window.location.assign(
          new URL("/onboarding", window.location.origin).toString()
        );
        return;
      }

      setEmailSentTo(trimmedEmail);
    } catch {
      setErrorMessage(
        "Unable to create your account right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCardShell
      title="Create your LIFE OS"
      subtitle="Begin your personal planner and academic workspace"
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-[#B96F56] transition-colors hover:text-[#A45D46] hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      {emailSentTo ? (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#C9DBC7] bg-[#EDF4EC] text-[#456848]">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-editorial text-lg font-medium text-[#413A35]">
              Check your inbox
            </h2>
            <p className="text-xs leading-relaxed text-[#8D7D72]">
              We sent a verification link to{" "}
              <span className="font-medium text-[#413A35]">{emailSentTo}</span>.
              Confirm your email to complete onboarding.
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex w-full items-center justify-center rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-4 py-2.5 text-xs font-medium text-[#413A35] transition-colors hover:bg-[#F4D9C9]/50"
          >
            Back to Sign in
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
              htmlFor="signup-name"
              className="block text-xs font-medium text-[#413A35]"
            >
              Full name
            </label>
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Rudra Yashwardhan"
              className="mt-1.5 w-full rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 px-3.5 py-2.5 text-sm text-[#413A35] placeholder:text-[#A5968A] focus:border-[#B96F56] focus:bg-[#FCF9F4] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="block text-xs font-medium text-[#413A35]"
            >
              Email address
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@university.edu"
              className="mt-1.5 w-full rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 px-3.5 py-2.5 text-sm text-[#413A35] placeholder:text-[#A5968A] focus:border-[#B96F56] focus:bg-[#FCF9F4] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="signup-password"
              className="block text-xs font-medium text-[#413A35]"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 py-2.5 pl-3.5 pr-10 text-sm text-[#413A35] placeholder:text-[#A5968A] focus:border-[#B96F56] focus:bg-[#FCF9F4] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#8D7D72] transition-colors hover:text-[#413A35]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="signup-confirm"
              className="block text-xs font-medium text-[#413A35]"
            >
              Confirm password
            </label>
            <div className="relative mt-1.5">
              <input
                id="signup-confirm"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 py-2.5 pl-3.5 pr-10 text-sm text-[#413A35] placeholder:text-[#A5968A] focus:border-[#B96F56] focus:bg-[#FCF9F4] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#8D7D72] transition-colors hover:text-[#413A35]"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#B96F56] px-4 py-2.5 text-sm font-medium text-[#FCF9F4] transition-colors hover:bg-[#A45D46] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              <>
                Create account
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      )}
    </AuthCardShell>
  );
}
