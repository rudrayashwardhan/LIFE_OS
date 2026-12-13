import type { Metadata } from "next";
import {
  Caveat,
  JetBrains_Mono,
  Newsreader,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { LifeOsProvider } from "@/components/providers/LifeOsProvider";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["500", "600"],
});

export const metadata: Metadata = {
  title: "LIFE OS — Personal Editorial Planner",
  description:
    "A calm, editorial personal workspace for academics, career, fitness, goals, exploration, and daily reflection.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${newsreader.variable} ${jetbrainsMono.variable} ${caveat.variable} h-full antialiased`}
    >
      <body className="min-h-full overflow-x-hidden bg-[#F7EDE3] text-[#413A35] selection:bg-[#F4D9C9] selection:text-[#413A35]">
        <LifeOsProvider>{children}</LifeOsProvider>
      </body>
    </html>
  );
}
