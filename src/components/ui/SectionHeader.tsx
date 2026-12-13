import React from "react";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export function SectionHeader({
  title,
  subtitle,
  icon,
  action,
}: SectionHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-start gap-2.5">
        {icon ? (
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] text-[#B96F56]">
            {icon}
          </div>
        ) : null}
        <div>
          <h2 className="font-editorial text-lg font-medium leading-snug tracking-tight text-[#413A35]">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-0.5 text-xs text-[#8D7D72]">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
