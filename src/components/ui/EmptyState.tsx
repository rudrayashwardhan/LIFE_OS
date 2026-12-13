import React from "react";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#D9C5B4] bg-[#FAF4EC]/55 px-5 py-8 text-center">
      {icon ? (
        <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] text-[#B96F56]">
          {icon}
        </div>
      ) : null}
      <p className="font-editorial text-base font-medium text-[#413A35]">
        {title}
      </p>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#8D7D72]">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
