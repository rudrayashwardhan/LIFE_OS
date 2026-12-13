import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
}

/**
 * Warm paper surface container used across LIFE OS views.
 * Uses crisp hairline beige borders and restrained architectural corners.
 */
export function Card({ children, className = "", hoverable = false }: CardProps) {
  return (
    <section
      className={[
        "rounded-lg border border-[#E8D9CC] bg-[#FCF9F4]",
        "shadow-[0_1px_2px_rgba(65,58,53,0.04)]",
        hoverable
          ? "transition-colors duration-200 hover:border-[#D9C5B4] hover:bg-[#FAF4EC]"
          : "transition-colors duration-200",
        className,
      ].join(" ")}
    >
      {children}
    </section>
  );
}
