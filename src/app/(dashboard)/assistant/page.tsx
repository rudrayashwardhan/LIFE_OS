"use client";

import React, { useState } from "react";
import { Feather, Send, Sparkles, User } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { AiProposalCard } from "@/components/assistant/AiProposalCard";
import { useLifeOs } from "@/components/providers/LifeOsProvider";

const QUICK_PROMPTS = [
  "Suggest a focused study block for today",
  "Suggest a priority task to add to Today",
  "What are my open priorities and deadlines?",
  "Summarize my goals and career pipeline",
];

export default function AssistantPage() {
  const {
    state,
    sendAssistantMessage,
    approveProposal,
    dismissProposal,
  } = useLifeOs();
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || sending) return;
    const text = input;
    setInput("");
    setSending(true);
    try {
      await sendAssistantMessage(text);
    } finally {
      setSending(false);
    }
  }

  async function triggerQuickPrompt(prompt: string) {
    if (sending) return;
    setSending(true);
    try {
      await sendAssistantMessage(prompt);
    } finally {
      setSending(false);
    }
  }

  const openTasks = state.tasks.filter((p) => !p.completed).length;
  const openDeadlines = state.assessments.filter(
    (a) => a.status !== "submitted" && a.status !== "graded"
  ).length;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Main Conversation Workspace */}
      <Card className="flex h-[calc(100vh-10rem)] min-h-[480px] flex-col p-5 sm:p-6 lg:col-span-7">
        <SectionHeader
          title="AI Companion"
          subtitle="Grounded in your real LIFE OS ledger — suggestions await your approval"
          icon={<Sparkles className="h-4 w-4" />}
          action={<Badge tone="peach">Suggest-Only</Badge>}
        />

        {/* Messages */}
        <div className="mt-4 flex-1 space-y-3.5 overflow-y-auto pr-1">
          {state.chatMessages.length === 0 ? (
            <EmptyState
              icon={<Feather className="h-4 w-4" />}
              title="Start a quiet planning check-in"
              description="Ask about your open tasks, upcoming deadlines, or request a proposed study block. Nothing is added to your calendar or ledger without your explicit click."
            />
          ) : (
            state.chatMessages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={[
                    "flex items-start gap-3",
                    isUser ? "flex-row-reverse" : "",
                  ].join(" ")}
                >
                  <div
                    className={[
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                      isUser
                        ? "border-[#E3BEB1] bg-[#F4D9C9]/80 text-[#8E4C37]"
                        : "border-[#E8D9CC] bg-[#FAF4EC] text-[#B96F56]",
                    ].join(" ")}
                  >
                    {isUser ? (
                      <User className="h-4 w-4" />
                    ) : (
                      <Feather className="h-4 w-4" />
                    )}
                  </div>

                  <div
                    className={[
                      "max-w-[84%] rounded-lg border px-4 py-3 text-sm leading-relaxed",
                      isUser
                        ? "border-[#E3BEB1] bg-[#F4D9C9]/45 text-[#413A35]"
                        : "border-[#E8D9CC] bg-[#FAF4EC] text-[#413A35]",
                    ].join(" ")}
                  >
                    <p>{msg.content}</p>
                    <p className="mt-1.5 font-mono text-[10px] text-[#8D7D72]">
                      {msg.timestamp}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="mt-4 flex items-center gap-2 border-t border-[#E8D9CC] pt-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask to suggest a focus block, review deadlines, or organize Today..."
            className="flex-1 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/70 px-4 py-2.5 text-sm text-[#413A35] placeholder:text-[#A5968A] focus:border-[#B96F56] focus:bg-[#FCF9F4] focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#B96F56] px-4 py-2.5 text-sm font-medium text-[#FCF9F4] transition-colors hover:bg-[#A45D46] disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </Card>

      {/* Proposals Queue + Quick Prompts + Live Context */}
      <div className="space-y-5 lg:col-span-5">
        <Card className="p-5">
          <SectionHeader
            title="Pending & Recent Proposals"
            subtitle="Edit title or approve before saving to Today or Planner"
            icon={<Sparkles className="h-4 w-4" />}
          />
          <div className="mt-3.5 space-y-2.5">
            {state.recommendations.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#D9C5B4] bg-[#FAF4EC]/50 p-4 text-center text-xs text-[#8D7D72]">
                No proposals yet. Try asking the Companion to suggest a study
                block or priority task.
              </p>
            ) : (
              state.recommendations.slice(0, 5).map((rec) => (
                <AiProposalCard
                  key={rec.id}
                  proposal={rec}
                  onApprove={approveProposal}
                  onDismiss={dismissProposal}
                />
              ))
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="font-editorial text-base font-medium text-[#413A35]">
            Prompts to Try
          </h3>
          <p className="mt-1 text-xs text-[#8D7D72]">
            Grounded strictly in your current LIFE OS entries.
          </p>
          <div className="mt-3 space-y-2">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={sending}
                onClick={() => {
                  void triggerQuickPrompt(prompt);
                }}
                className="w-full rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/70 px-3.5 py-2.5 text-left text-xs font-medium text-[#413A35] transition-colors hover:border-[#B96F56]/50 hover:bg-[#F4D9C9]/45 disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="font-editorial text-base font-medium text-[#413A35]">
            Live Workspace Context
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-[#6E6056]">
            <li className="flex justify-between">
              <span>Open tasks</span>
              <span className="font-mono font-medium text-[#413A35]">
                {openTasks}
              </span>
            </li>
            <li className="flex justify-between">
              <span>Schedule blocks</span>
              <span className="font-mono font-medium text-[#413A35]">
                {state.scheduleBlocks.length}
              </span>
            </li>
            <li className="flex justify-between">
              <span>Open assessments</span>
              <span className="font-mono font-medium text-[#413A35]">
                {openDeadlines}
              </span>
            </li>
            <li className="flex justify-between">
              <span>Active goals</span>
              <span className="font-mono font-medium text-[#413A35]">
                {state.goals.length}
              </span>
            </li>
            <li className="flex justify-between">
              <span>Career applications</span>
              <span className="font-mono font-medium text-[#413A35]">
                {state.careerApplications.length}
              </span>
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
