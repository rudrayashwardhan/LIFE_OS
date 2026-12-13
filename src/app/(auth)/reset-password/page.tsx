"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
import { createClient } from "@/lib/supabase/client";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const code = searchParams.get("code");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [hasValidSession, setHasValidSession] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [updated, setUpdated] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function verifyRecoverySession() {
      try {
        if (code) {
          await supabase.auth.exchangeCodeForSession(code);
        }
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (active) {
          setHasValidSession(Boolean(user));
        }
      } catch {
        if (active) setHasValidSession(false);
      } finally {
        if (active) setCheckingSession(false);
      }
    }

    verifyRecoverySession();
    return () => {
      active = false;
    };
  }, [code]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (password.length < 8) {
      setErrorMessage("New password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setUpdated(true);
      setTimeout(() => {
        window.location.assign(
          new URL("/", window.location.origin).toString()
        );
      }, 1000);
    } catch {
      setErrorMessage(
        "Unable to update your password right now. Please request a new reset link."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCardShell
      title="Set a new password"
      subtitle="Choose a strong password for your LIFE OS account"
    >
      {checkingSession ? (
        <div className="flex items-center justify-center gap-2 py-8 text-xs text-[#8D7D72]">
          <Loader2 className="h-4 w-4 animate-spin text-[#B96F56]" />
          <span>Verifying recovery session...</span>
        </div>
      ) : !hasValidSession ? (
        <div className="space-y-4 text-center">
          <p className="text-xs leading-relaxed text-[#8D7D72]">
            This recovery session is missing or has expired. Please request a
            new password reset link.
          </p>
          <Link
            href="/forgot-password"
            className="inline-flex w-full items-center justify-center rounded-lg bg-[#B96F56] px-4 py-2.5 text-xs font-medium text-[#FCF9F4] transition-colors hover:bg-[#A45D46]"
          >
            Request new recovery link
          </Link>
        </div>
      ) : updated ? (
        <div className="space-y-3 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#C9DBC7] bg-[#EDF4EC] text-[#456848]">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <h2 className="font-editorial text-lg font-medium text-[#413A35]">
            Password updated
          </h2>
          <p className="text-xs text-[#8D7D72]">
            Opening your Command Center...
          </p>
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
              htmlFor="reset-password"
              className="block text-xs font-medium text-[#413A35]"
            >
              New password
            </label>
            <div className="relative mt-1.5">
              <input
                id="reset-password"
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
              htmlFor="reset-confirm"
              className="block text-xs font-medium text-[#413A35]"
            >
              Confirm new password
            </label>
            <input
              id="reset-confirm"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your new password"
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
                Updating password...
              </>
            ) : (
              <>
                <KeyRound className="h-4 w-4" />
                Update password
              </>
            )}
          </button>
        </form>
      )}
    </AuthCardShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7EDE3] text-xs text-[#8D7D72]">
          Loading recovery page...
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
