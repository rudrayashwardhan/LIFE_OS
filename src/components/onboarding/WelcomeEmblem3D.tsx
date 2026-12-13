"use client";

import React, { useState } from "react";
import { BookOpenText } from "lucide-react";

const QUOTE = {
  text: "How we spend our days is, of course, how we spend our lives.",
  author: "Annie Dillard",
};

interface WelcomeEmblem3DProps {
  showQuote?: boolean;
}

/**
 * Sculptural CSS 3D LIFE OS Emblem.
 * Keeps `perspective` on a static non-transformed stage container so inner `preserve-3d`
 * layers and the entrance pop-out animation maintain genuine Z-axis depth.
 */
export function WelcomeEmblem3D({ showQuote = true }: WelcomeEmblem3DProps) {
  const [tilt, setTilt] = useState({ rx: 8, ry: -9 });
  const [hovered, setHovered] = useState(false);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Math.round(-y * 24 * 10) / 10,
      ry: Math.round(x * 24 * 10) / 10,
    });
  }

  return (
    <div className="flex flex-col items-center text-center">
      {/* Static 3D Perspective Stage (no transform on this wrapper so preserve-3d works cleanly) */}
      <div
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => {
          setHovered(false);
          setTilt({ rx: 8, ry: -9 });
        }}
        onPointerMove={handlePointerMove}
        className="relative flex h-52 w-52 cursor-default flex-col items-center justify-center select-none sm:h-56 sm:w-56"
        style={{ perspective: "1100px" }}
        aria-hidden="true"
      >
        {/* Entrance Pop-Out Layer (preserves 3D into floating object) */}
        <div
          className="emblem-pop-out flex items-center justify-center"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Sculpted Multi-Plane Floating & Interactive Tilt Object */}
          <div
            className={[
              "relative flex h-40 w-40 items-center justify-center transition-transform duration-300 ease-out",
              hovered ? "" : "emblem-float",
            ].join(" ")}
            style={{
              transformStyle: "preserve-3d",
              transform: hovered
                ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
                : undefined,
            }}
          >
            {/* Extruded Rear Rim Depth Stack (warm terracotta & parchment slices) */}
            <div
              className="absolute inset-4 rounded-2xl border border-[#CFAF99] bg-[#DFC3AF]"
              style={{ transform: "translateZ(-22px) rotateZ(45deg)" }}
            />
            <div
              className="absolute inset-4 rounded-2xl border border-[#D8BCAA] bg-[#E8CEBC]"
              style={{ transform: "translateZ(-15px) rotateZ(45deg)" }}
            />
            <div
              className="absolute inset-4 rounded-2xl border border-[#DFC9B8] bg-[#F4D9C9]"
              style={{ transform: "translateZ(-8px) rotateZ(45deg)" }}
            />

            {/* Tilted Architectural Outer Compass Ring */}
            <div
              className="absolute inset-0 rounded-full border border-dashed border-[#CBB49E]"
              style={{
                transform: "translateZ(6px) rotateX(18deg) rotateY(-12deg)",
              }}
            />

            {/* Warm Terracotta Meridian Frame */}
            <div
              className="absolute inset-3 rounded-full border border-[#B96F56]/50"
              style={{ transform: "translateZ(15px)" }}
            />

            {/* Primary Sculpted Ivory Medallion Face with Directional Warm Studio Lighting */}
            <div
              className="relative flex h-26 w-26 flex-col items-center justify-center rounded-full border border-[#E8D9CC]"
              style={{
                transform: "translateZ(30px)",
                background:
                  "radial-gradient(circle at 30% 25%, #FFFFFF 0%, #FCF9F4 56%, #F2E6D9 100%)",
                boxShadow:
                  "inset 0 1px 2px rgba(255,255,255,0.9), inset 0 -4px 10px rgba(185,111,86,0.08), 0 10px 24px rgba(65,58,53,0.10)",
              }}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] text-[#B96F56]">
                <BookOpenText className="h-5 w-5" strokeWidth={1.65} />
              </div>
              <span className="font-editorial mt-1.5 text-[11px] font-medium tracking-[0.2em] text-[#413A35]">
                LIFE OS
              </span>
            </div>

            {/* Floating Brass/Terracotta North Accent Marker */}
            <div
              className="absolute top-1.5 h-2.5 w-2.5 rounded-full border border-[#FCF9F4] bg-[#B96F56] shadow-xs"
              style={{ transform: "translateZ(42px)" }}
            />
          </div>
        </div>

        {/* Realistic Grounded Soft Shadow Beneath Floating Emblem */}
        <div
          className="emblem-shadow-breathe mt-2 h-3.5 w-28 rounded-full"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(65,58,53,0.22) 0%, rgba(65,58,53,0.0) 72%)",
          }}
        />
      </div>

      {showQuote ? (
        <blockquote className="mt-2 max-w-md space-y-1.5 px-2">
          <p className="font-editorial text-lg italic leading-relaxed text-[#413A35] sm:text-xl">
            &ldquo;{QUOTE.text}&rdquo;
          </p>
          <footer className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8D7D72]">
            — {QUOTE.author}
          </footer>
        </blockquote>
      ) : null}
    </div>
  );
}
