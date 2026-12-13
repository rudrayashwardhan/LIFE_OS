import React from "react";
import { OpeningIntroGate } from "@/components/auth/OpeningIntroGate";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen w-full">
      <OpeningIntroGate>{children}</OpeningIntroGate>
    </main>
  );
}
