import React from "react";
import { BookOpenText, ShieldCheck } from "lucide-react";

interface AuthCardShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthCardShell({
  title,
  subtitle,
  children,
  footer,
}: AuthCardShellProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7EDE3] px-4 py-10 sm:px-6">
      <div className="w-full max-w-md space-y-6 animate-fade-up">
        {/* LIFE OS Editorial Mark */}
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 inline-flex items-center gap-2.5 rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3.5 py-2 shadow-[0_1px_2px_rgba(65,58,53,0.04)]">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E8D9CC] bg-[#F4D9C9]/70 text-[#B96F56]">
              <BookOpenText className="h-3.5 w-3.5" />
            </span>
            <span className="font-editorial text-base font-semibold tracking-tight text-[#413A35]">
              LIFE OS
            </span>
          </div>

          <h1 className="font-editorial text-3xl font-medium tracking-tight text-[#413A35]">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-[#8D7D72]">{subtitle}</p>
        </div>

        {/* Paper Card */}
        <div className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] p-6 shadow-[0_1px_3px_rgba(65,58,53,0.05)] sm:p-7">
          {children}
        </div>

        {footer ? (
          <div className="text-center text-xs text-[#8D7D72]">{footer}</div>
        ) : null}

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#8D7D72]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#5D7F60]" />
          <span>Protected by Supabase Auth &amp; Row Level Security</span>
        </div>
      </div>
    </div>
  );
}
