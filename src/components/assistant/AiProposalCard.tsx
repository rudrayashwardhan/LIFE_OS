"use client";

import React, { useState } from "react";
import { Check, Pencil, X } from "lucide-react";
import { Badge, categoryTone } from "@/components/ui/Badge";
import type { AiProposalItem } from "@/types/life-os";

interface AiProposalCardProps {
  proposal: AiProposalItem;
  onApprove: (recommendationId: string, overrideTitle?: string) => Promise<boolean>;
  onDismiss: (recommendationId: string) => Promise<void>;
}

export function AiProposalCard({
  proposal,
  onApprove,
  onDismiss,
}: AiProposalCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(
    proposal.proposal.title || proposal.title
  );
  const [saving, setSaving] = useState(false);

  const isApplied = proposal.status === "applied";
  const isDismissed = proposal.status === "dismissed";

  async function handleApprove() {
    setSaving(true);
    try {
      await onApprove(proposal.id, draftTitle.trim() || undefined);
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/80 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge tone={categoryTone(proposal.category)}>
            {proposal.category}
          </Badge>
          <span className="rounded border border-[#E8D9CC] bg-[#FCF9F4] px-1.5 py-0.5 font-mono text-[10px] text-[#8D7D72]">
            {proposal.proposal.kind === "schedule_block"
              ? "Schedule Block"
              : "Diary Task"}
          </span>
        </div>
        {proposal.impactLabel ? (
          <span className="font-mono text-[11px] text-[#456848]">
            {proposal.impactLabel}
          </span>
        ) : null}
      </div>

      {isEditing ? (
        <div className="mt-2.5">
          <input
            type="text"
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            aria-label="Edit suggested title before saving"
            className="w-full rounded-lg border border-[#D9C5B4] bg-[#FCF9F4] px-3 py-1.5 text-sm text-[#413A35] focus:border-[#B96F56] focus:outline-none"
          />
        </div>
      ) : (
        <p className="mt-2 text-sm font-medium text-[#413A35]">
          {draftTitle}
        </p>
      )}

      <p className="mt-1 text-xs leading-relaxed text-[#6E6056]">
        {proposal.reason}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {isApplied ? (
          <span className="inline-flex items-center gap-1 rounded-md border border-[#C6D6C7] bg-[#EEF4EE] px-2.5 py-1 font-mono text-[11px] text-[#456848]">
            <Check className="h-3 w-3" />
            Approved & Saved
          </span>
        ) : isDismissed ? (
          <span className="font-mono text-[11px] text-[#8D7D72]">
            Dismissed
          </span>
        ) : (
          <>
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                void handleApprove();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4] transition-colors hover:bg-[#A45D46] disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" />
              {saving
                ? "Saving..."
                : `Approve ${
                    proposal.proposal.kind === "schedule_block"
                      ? "Block"
                      : "Task"
                  }`}
            </button>
            <button
              type="button"
              onClick={() => setIsEditing((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1.5 text-xs text-[#6E6056] transition-colors hover:border-[#D9C5B4] hover:text-[#413A35]"
            >
              <Pencil className="h-3 w-3" />
              {isEditing ? "Done Editing" : "Edit"}
            </button>
            <button
              type="button"
              onClick={() => {
                void onDismiss(proposal.id);
              }}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-[#8D7D72] transition-colors hover:bg-[#EFE4D9] hover:text-[#413A35]"
            >
              <X className="h-3.5 w-3.5" />
              Dismiss
            </button>
          </>
        )}
      </div>
    </div>
  );
}
