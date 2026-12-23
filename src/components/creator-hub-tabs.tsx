"use client";

import React, { useState } from "react";
import {
  BadgeCheck,
  Building2,
  CalendarDays,
  Check,
  Download,
  Inbox,
  Layers,
  Megaphone,
  MessageCircle,
  Plus,
  Send,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import type {
  AudienceContact,
  AutoReplyRule,
  BroadcastItem,
  CeoRelation,
  CeoTagMeta,
  CreatorMessage,
  ScheduledPost,
  VerificationApplication,
} from "@/lib/types";
import { generateId } from "@/lib/extended-store";
import { isValidSafeUrl, normalizeUrl } from "@/lib/validation";

interface NotifyFn {
  (message: string, tone?: "ok" | "error"): void;
}

/* ---------------------------------------------------------
 * CEO TAG & DATABASE VERIFICATION CARD
 * --------------------------------------------------------- */
export function CeoTagCard({
  ceoTag,
  verifiedFromDb,
  verificationApplication,
  username,
  supabaseConfigured,
  onChange,
  onSaveToDb,
  onOpenVerificationApp,
  notify,
}: {
  ceoTag: CeoTagMeta;
  /** Authoritative `profiles.verified` value from the database */
  verifiedFromDb: boolean;
  verificationApplication?: VerificationApplication | null;
  username: string;
  supabaseConfigured: boolean;
  onChange: (next: CeoTagMeta) => void;
  onSaveToDb?: (next: CeoTagMeta) => Promise<void>;
  onOpenVerificationApp?: () => void;
  notify: NotifyFn;
}) {
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (onSaveToDb) {
        await onSaveToDb(ceoTag);
      }
      notify("CEO tag saved");
    } finally {
      setSaving(false);
    }
  };

  const hasPendingApp =
    verificationApplication?.status === "pending" || ceoTag.verificationRequested;

  return (
    <div className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#1E2330]" />
            <h2 className="font-serif text-lg font-semibold text-[#1E2330]">
              CEO tag & verification
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#615A50]">
            Display a role tag like{" "}
            <span className="font-medium text-[#1E2330]">CEO of Company</span> or{" "}
            <span className="font-medium text-[#1E2330]">CEO in Company</span> on
            your profile.
          </p>
        </div>

        {/* Authoritative DB verification badge status */}
        {verifiedFromDb ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B6DDFB] bg-[#EFF8FF] px-3 py-1 text-xs font-semibold text-[#0F4C75]">
            <BadgeCheck className="h-4 w-4 text-[#1D9BF0]" />
            Verified in database
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DDD0] bg-[#F3F3F1] px-3 py-1 text-xs font-medium text-[#5A5F6D]">
            <BadgeCheck className="h-3.5 w-3.5 text-[#9AA0AC]" />
            {hasPendingApp ? "Verification pending" : "Not verified"}
          </span>
        )}
      </div>

      {/* Live preview badge */}
      {ceoTag.enabled && ceoTag.company.trim() && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-[#ECECE7] bg-[#F3F3F1] px-4 py-3 text-xs">
          <span className="text-[#5A5F6D]">Profile badge preview:</span>
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold"
            style={{
              backgroundColor: verifiedFromDb ? "#EFF8FF" : "#FFFFFF",
              borderColor: verifiedFromDb ? "#B6DDFB" : "#D8CFC0",
              color: verifiedFromDb ? "#0F4C75" : "#1E2330",
            }}
          >
            <Building2 className="h-3.5 w-3.5" />
            {ceoTag.title || "CEO"} {ceoTag.relation} {ceoTag.company.trim()}
            {verifiedFromDb && (
              <BadgeCheck className="h-3.5 w-3.5 text-[#1D9BF0]" />
            )}
          </span>
        </div>
      )}

      {/* Enable toggle */}
      <div className="mt-5 flex items-center justify-between border-t border-[#EFEAE0] pt-4">
        <div>
          <div className="text-sm font-medium text-[#1E2330]">Show CEO tag on profile</div>
          <div className="text-xs text-[#7A7165]">
            Appears directly beneath @{username}
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={ceoTag.enabled}
          onClick={() => onChange({ ...ceoTag, enabled: !ceoTag.enabled })}
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
            ceoTag.enabled ? "bg-[#1E2330]" : "bg-[#D8CFC0]"
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
              ceoTag.enabled ? "left-[22px]" : "left-0.5"
            }`}
          />
        </button>
      </div>

      {/* Role fields */}
      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_100px_1.2fr]">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#5C554B]">
            Role / Title
          </label>
          <input
            type="text"
            maxLength={40}
            value={ceoTag.title}
            onChange={(e) => onChange({ ...ceoTag, title: e.target.value })}
            placeholder="CEO"
            className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-2 text-sm focus:border-[#1E2330] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#5C554B]">
            Relation
          </label>
          <select
            value={ceoTag.relation}
            onChange={(e) =>
              onChange({ ...ceoTag, relation: e.target.value as CeoRelation })
            }
            className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-2.5 py-2 text-sm focus:border-[#1E2330] focus:bg-white focus:outline-none"
          >
            <option value="of">of</option>
            <option value="in">in</option>
            <option value="at">at</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#5C554B]">
            Company name
          </label>
          <input
            type="text"
            maxLength={60}
            value={ceoTag.company}
            onChange={(e) => onChange({ ...ceoTag, company: e.target.value })}
            placeholder="e.g. Linkleaf Studio"
            className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-2 text-sm focus:border-[#1E2330] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Verification proof / database notice */}
      <div className="mt-4 rounded-2xl border border-[#ECECE7] bg-[#F3F3F1] p-4">
        <div className="text-xs font-semibold text-[#1E2330]">
          How verification works
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[#5A5F6D]">
          The blue checkmark on the frontend is strictly controlled by{" "}
          <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px]">
            profiles.verified
          </code>{" "}
          in the database
          {supabaseConfigured ? " (Supabase)" : ""}. Users cannot self-verify.
        </p>
        {!verifiedFromDb && (
          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-[#5A5F6D]">
              {verificationApplication?.status === "pending" ? (
                <span>
                  Application submitted for{" "}
                  <strong className="text-[#1E2330]">
                    {verificationApplication.fullName}
                  </strong>{" "}
                  ({verificationApplication.submittedAt?.slice(0, 10) ?? "pending"}).
                </span>
              ) : (
                <span>
                  Requires ages 14–18, TikTok link, 10k+ followers/subscribers,
                  and a short reason.
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onOpenVerificationApp}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#1D9BF0] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#1788D4]"
            >
              <BadgeCheck className="h-3.5 w-3.5" />
              {verificationApplication?.status === "pending"
                ? "View / edit application"
                : "Apply for blue badge"}
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#1E2330] px-5 py-2 text-xs font-semibold text-white hover:bg-[#31384A] disabled:opacity-60"
        >
          <Check className="h-3.5 w-3.5" />
          Save CEO tag
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
 * MESSAGES TAB (Stacks, Broadcasts, Spotlight)
 * --------------------------------------------------------- */
export function MessagesTab({
  messages,
  broadcasts,
  onChangeMessages,
  onChangeBroadcasts,
  notify,
}: {
  messages: CreatorMessage[];
  broadcasts: BroadcastItem[];
  onChangeMessages: (next: CreatorMessage[]) => void;
  onChangeBroadcasts: (next: BroadcastItem[]) => void;
  notify: NotifyFn;
}) {
  const [view, setView] = useState<"stacks" | "broadcasts">("stacks");
  const [filterSpotlight, setFilterSpotlight] = useState(false);

  // Broadcast form
  const [bTitle, setBTitle] = useState("");
  const [bBody, setBBody] = useState("");
  const [bCtaLabel, setBCtaLabel] = useState("");
  const [bCtaUrl, setBCtaUrl] = useState("");

  const unreadCount = messages.filter((m) => !m.isRead).length;
  const displayedMessages = filterSpotlight
    ? messages.filter((m) => m.isSpotlight)
    : messages;

  const handlePublishBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bTitle.trim() || !bBody.trim()) {
      notify("Add a broadcast headline and message.", "error");
      return;
    }
    const cleanUrl = bCtaUrl.trim() ? normalizeUrl(bCtaUrl) : "";
    if (cleanUrl && !isValidSafeUrl(cleanUrl)) {
      notify("Enter a valid http(s) URL.", "error");
      return;
    }
    const entry: BroadcastItem = {
      id: generateId("bc"),
      title: bTitle.trim(),
      body: bBody.trim(),
      ctaLabel: bCtaLabel.trim(),
      ctaUrl: cleanUrl,
      status: "published",
      createdAt: new Date().toISOString(),
    };
    onChangeBroadcasts([entry, ...broadcasts]);
    setBTitle("");
    setBBody("");
    setBCtaLabel("");
    setBCtaUrl("");
    notify("Broadcast published on your profile");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold tracking-tight text-[#1E2330]">
          Messaging
        </h1>
        <p className="text-sm text-[#615A50]">
          Manage visitor inquiries and publish broadcasts straight to your profile.
        </p>
      </div>

      {/* Stacks & Broadcasts cards (inspired by Messaging screenshot) */}
      <div className="grid grid-cols-2 gap-3.5">
        <button
          type="button"
          onClick={() => setView("stacks")}
          className={`rounded-3xl border p-5 text-left transition-all ${
            view === "stacks"
              ? "border-[#1E2330] bg-white shadow-sm ring-1 ring-[#1E2330]"
              : "border-[#E5DDD0] bg-white hover:border-[#C5BFB4]"
          }`}
        >
          <Layers className="h-5 w-5 text-[#1E2330]" />
          <div className="mt-3 text-base font-semibold text-[#1E2330]">Stacks</div>
          <div className="mt-0.5 text-xs text-[#6B6358]">
            {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setView("broadcasts")}
          className={`rounded-3xl border p-5 text-left transition-all ${
            view === "broadcasts"
              ? "border-[#1E2330] bg-white shadow-sm ring-1 ring-[#1E2330]"
              : "border-[#E5DDD0] bg-white hover:border-[#C5BFB4]"
          }`}
        >
          <Megaphone className="h-5 w-5 text-[#1E2330]" />
          <div className="mt-3 text-base font-semibold text-[#1E2330]">
            Broadcasts
          </div>
          <div className="mt-0.5 text-xs text-[#6B6358]">
            {broadcasts.length} broadcast{broadcasts.length === 1 ? "" : "s"}
          </div>
        </button>
      </div>

      {view === "stacks" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setFilterSpotlight((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                filterSpotlight
                  ? "border-[#1E2330] bg-[#1E2330] text-white"
                  : "border-[#E5DDD0] bg-white text-[#1E2330]"
              }`}
            >
              <Star className="h-3.5 w-3.5" />
              Spotlight
            </button>
            <span className="text-xs text-[#6B6358]">Everything else</span>
          </div>

          {displayedMessages.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#D8CFC0] bg-white p-12 text-center">
              <Inbox className="mx-auto h-8 w-8 text-[#9AA0AC]" />
              <div className="mt-3 text-sm font-semibold text-[#1E2330]">
                No messages found
              </div>
              <p className="mt-1 text-xs text-[#6B6358]">
                Messages sent from your public Linkleaf profile appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {displayedMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="rounded-2xl border border-[#E5DDD0] bg-white p-4 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-[#1E2330]">
                        {msg.senderName}
                      </div>
                      <div className="font-mono text-[11px] text-[#6B6358]">
                        {msg.senderEmail} · {msg.createdAt.slice(0, 10)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          onChangeMessages(
                            messages.map((m) =>
                              m.id === msg.id
                                ? { ...m, isSpotlight: !m.isSpotlight, isRead: true }
                                : m
                            )
                          )
                        }
                        className={`rounded-full p-1.5 ${
                          msg.isSpotlight
                            ? "bg-[#E9C0E9] text-[#502274]"
                            : "text-[#7A7165] hover:bg-[#F3F3F1]"
                        }`}
                        title="Toggle Spotlight"
                      >
                        <Star className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onChangeMessages(messages.filter((m) => m.id !== msg.id));
                          notify("Message removed");
                        }}
                        className="rounded-full p-1.5 text-[#8C6D68] hover:bg-red-50 hover:text-red-700"
                        title="Delete message"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4B443B]">
                    {msg.body}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {view === "broadcasts" && (
        <div className="space-y-5">
          <form
            onSubmit={handlePublishBroadcast}
            className="rounded-3xl border border-[#DFD6C7] bg-white p-6 shadow-xs"
          >
            <h2 className="text-sm font-semibold text-[#1E2330]">
              New broadcast announcement
            </h2>
            <div className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={bTitle}
                onChange={(e) => setBTitle(e.target.value)}
                placeholder="Headline (e.g. New drop live this Friday)"
                className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 text-sm focus:border-[#1E2330] focus:bg-white focus:outline-none"
              />
              <textarea
                rows={2}
                required
                value={bBody}
                onChange={(e) => setBBody(e.target.value)}
                placeholder="Share a quick update shown at the top of your Linkleaf…"
                className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 text-sm focus:border-[#1E2330] focus:bg-white focus:outline-none"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={bCtaLabel}
                  onChange={(e) => setBCtaLabel(e.target.value)}
                  placeholder="Button label (optional)"
                  className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 text-sm focus:border-[#1E2330] focus:bg-white focus:outline-none"
                />
                <input
                  type="text"
                  value={bCtaUrl}
                  onChange={(e) => setBCtaUrl(e.target.value)}
                  placeholder="https://... (optional)"
                  className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 font-mono text-xs focus:border-[#1E2330] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1E2330] px-5 py-2 text-xs font-semibold text-white hover:bg-[#31384A]"
              >
                <Send className="h-3.5 w-3.5" />
                Publish broadcast
              </button>
            </div>
          </form>

          {broadcasts.length > 0 && (
            <div className="space-y-3">
              {broadcasts.map((bc) => (
                <div
                  key={bc.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-[#E5DDD0] bg-white p-4 shadow-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#1E2330]">
                        {bc.title}
                      </span>
                      <span className="rounded-full bg-[#E9C0E9] px-2 py-0.5 text-[10px] font-semibold text-[#1E2330]">
                        {bc.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#615A50]">{bc.body}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeBroadcasts(broadcasts.filter((x) => x.id !== bc.id));
                      notify("Broadcast deleted");
                    }}
                    className="rounded-full p-2 text-[#8C6D68] hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------
 * TOOLS TAB (Audience Manager, Social Planner, Auto-Reply)
 * --------------------------------------------------------- */
export function ToolsTab({
  audience,
  scheduledPosts,
  autoReplies,
  onChangeAudience,
  onChangePosts,
  onChangeReplies,
  username,
  verifiedFromDb,
  verificationPending = false,
  onOpenVerificationApp,
  notify,
}: {
  audience: AudienceContact[];
  scheduledPosts: ScheduledPost[];
  autoReplies: AutoReplyRule[];
  onChangeAudience: (next: AudienceContact[]) => void;
  onChangePosts: (next: ScheduledPost[]) => void;
  onChangeReplies: (next: AutoReplyRule[]) => void;
  username: string;
  verifiedFromDb: boolean;
  verificationPending?: boolean;
  onOpenVerificationApp?: () => void;
  notify: NotifyFn;
}) {
  const [tool, setTool] = useState<"audience" | "planner" | "autoreply">("audience");

  // Audience form
  const [cName, setCName] = useState("");
  const [cEmail, setCEmail] = useState("");
  const [cTag, setCTag] = useState("Subscriber");

  // Planner form
  const [pPlatform, setPPlatform] = useState<ScheduledPost["platform"]>("instagram");
  const [pDate, setPDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [pCaption, setPCaption] = useState("");

  // Auto-reply form
  const [rPlatform, setRPlatform] = useState<AutoReplyRule["platform"]>("instagram");
  const [rKeyword, setRKeyword] = useState("");
  const [rReply, setRReply] = useState("");

  const handleExportCsv = () => {
    const header = "Name,Email,Tag,Source,Added\n";
    const rows = audience
      .map(
        (c) =>
          `"${c.name.replace(/"/g, '""')}","${c.email}","${c.tag}","${c.source}","${c.createdAt.slice(0, 10)}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `linkleaf-${username}-audience.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Audience exported as CSV");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-[#1E2330]">
            Creator tools
          </h1>
          <p className="text-sm text-[#615A50]">
            Audience manager, social planner, and auto-reply templates.
          </p>
        </div>

        {verifiedFromDb ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B6DDFB] bg-[#EFF8FF] px-3 py-1 text-xs font-semibold text-[#0F4C75]">
            <BadgeCheck className="h-4 w-4 text-[#1D9BF0]" />
            Verified
          </span>
        ) : (
          <button
            type="button"
            onClick={onOpenVerificationApp}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#B6DDFB] bg-[#EFF8FF] px-3.5 py-1.5 text-xs font-semibold text-[#0F4C75] transition-colors hover:bg-[#DFF1FF]"
          >
            <BadgeCheck className="h-4 w-4 text-[#1D9BF0]" />
            {verificationPending ? "Application pending" : "Apply for blue badge"}
          </button>
        )}
      </div>

      {/* Tool switcher cards (inspired by More/Tools screenshot) */}
      <div className="grid gap-3 sm:grid-cols-3">
        {(
          [
            {
              id: "audience",
              title: "Audience manager",
              desc: "Grow your list of contacts",
              icon: Users,
            },
            {
              id: "planner",
              title: "Social planner",
              desc: "Schedule content & post ideas",
              icon: CalendarDays,
            },
            {
              id: "autoreply",
              title: "Auto-reply",
              desc: "Instant DM reply templates",
              icon: MessageCircle,
            },
          ] as const
        ).map(({ id, title, desc, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTool(id)}
            className={`rounded-3xl border p-4 text-left transition-all ${
              tool === id
                ? "border-[#1E2330] bg-white shadow-sm ring-1 ring-[#1E2330]"
                : "border-[#E5DDD0] bg-white hover:border-[#C5BFB4]"
            }`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F3F3F1] text-[#1E2330]">
              <Icon className="h-5 w-5" />
            </div>
            <div className="mt-3 text-sm font-semibold text-[#1E2330]">{title}</div>
            <div className="mt-0.5 text-xs text-[#6B6358]">{desc}</div>
          </button>
        ))}
      </div>

      {/* AUDIENCE MANAGER */}
      {tool === "audience" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!cEmail.trim()) return;
              onChangeAudience([
                {
                  id: generateId("cnt"),
                  name: cName.trim() || cEmail.split("@")[0],
                  email: cEmail.trim(),
                  source: "Studio",
                  tag: cTag.trim() || "Subscriber",
                  createdAt: new Date().toISOString(),
                },
                ...audience,
              ]);
              setCName("");
              setCEmail("");
              notify("Contact added");
            }}
            className="rounded-3xl border border-[#DFD6C7] bg-white p-5 shadow-xs"
          >
            <div className="grid gap-3 sm:grid-cols-[1fr_1.2fr_140px_auto]">
              <input
                type="text"
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                placeholder="Name"
                className="rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-2 text-sm focus:border-[#1E2330] focus:bg-white focus:outline-none"
              />
              <input
                type="email"
                required
                value={cEmail}
                onChange={(e) => setCEmail(e.target.value)}
                placeholder="email@example.com"
                className="rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-2 text-sm focus:border-[#1E2330] focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                value={cTag}
                onChange={(e) => setCTag(e.target.value)}
                placeholder="Tag"
                className="rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-2 text-sm focus:border-[#1E2330] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-full bg-[#1E2330] px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </form>

          <div className="rounded-3xl border border-[#E5DDD0] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#1E2330]">
                Contacts ({audience.length})
              </h2>
              {audience.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6C7] px-3 py-1 text-xs font-medium text-[#1E2330] hover:bg-[#F3F3F1]"
                >
                  <Download className="h-3 w-3" />
                  Export CSV
                </button>
              )}
            </div>
            {audience.length === 0 ? (
              <p className="mt-4 text-xs text-[#6B6358]">
                No contacts yet. Add subscribers or customers above to build your owned list.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-[#EFEAE0]">
                {audience.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-2 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-[#1E2330]">{c.name}</span>{" "}
                      <span className="font-mono text-[#6B6358]">{c.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#F3F3F1] px-2.5 py-0.5 text-[10px] font-medium text-[#1E2330]">
                        {c.tag}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeAudience(audience.filter((x) => x.id !== c.id))
                        }
                        className="rounded-full p-1 text-[#8C6D68] hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SOCIAL PLANNER */}
      {tool === "planner" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!pCaption.trim()) return;
              onChangePosts([
                {
                  id: generateId("post"),
                  platform: pPlatform,
                  caption: pCaption.trim(),
                  scheduledDate: pDate,
                  status: "scheduled",
                  createdAt: new Date().toISOString(),
                },
                ...scheduledPosts,
              ]);
              setPCaption("");
              notify("Post scheduled");
            }}
            className="rounded-3xl border border-[#DFD6C7] bg-white p-5 shadow-xs space-y-3"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={pPlatform}
                onChange={(e) =>
                  setPPlatform(e.target.value as ScheduledPost["platform"])
                }
                className="rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-2 text-sm capitalize focus:border-[#1E2330] focus:bg-white focus:outline-none"
              >
                <option value="instagram">Instagram</option>
                <option value="tiktok">TikTok</option>
                <option value="youtube">YouTube</option>
                <option value="x">X / Twitter</option>
                <option value="linkedin">LinkedIn</option>
              </select>
              <input
                type="date"
                value={pDate}
                onChange={(e) => setPDate(e.target.value)}
                className="rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-2 text-sm focus:border-[#1E2330] focus:bg-white focus:outline-none"
              />
            </div>
            <textarea
              rows={2}
              required
              value={pCaption}
              onChange={(e) => setPCaption(e.target.value)}
              placeholder="Write your caption or post idea…"
              className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 text-sm focus:border-[#1E2330] focus:bg-white focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-full bg-[#1E2330] px-5 py-2 text-xs font-semibold text-white"
              >
                Schedule post
              </button>
            </div>
          </form>

          {scheduledPosts.length > 0 && (
            <div className="space-y-2.5">
              {scheduledPosts.map((post) => (
                <div
                  key={post.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-[#E5DDD0] bg-white p-4 shadow-xs"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="rounded-full bg-[#D2E823] px-2.5 py-0.5 font-semibold capitalize text-[#1E2330]">
                        {post.platform}
                      </span>
                      <span className="font-mono text-[#6B6358]">
                        {post.scheduledDate}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-[#1E2330]">{post.caption}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onChangePosts(scheduledPosts.filter((p) => p.id !== post.id))
                    }
                    className="rounded-full p-1.5 text-[#8C6D68] hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* AUTO-REPLY RULES */}
      {tool === "autoreply" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!rKeyword.trim() || !rReply.trim()) return;
              onChangeReplies([
                {
                  id: generateId("ar"),
                  platform: rPlatform,
                  keyword: rKeyword.trim().toUpperCase(),
                  replyText: rReply.trim(),
                  enabled: true,
                  createdAt: new Date().toISOString(),
                },
                ...autoReplies,
              ]);
              setRKeyword("");
              setRReply("");
              notify("Auto-reply rule saved");
            }}
            className="rounded-3xl border border-[#DFD6C7] bg-white p-5 shadow-xs space-y-3"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={rPlatform}
                onChange={(e) =>
                  setRPlatform(e.target.value as AutoReplyRule["platform"])
                }
                className="rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-2 text-sm capitalize focus:border-[#1E2330] focus:bg-white focus:outline-none"
              >
                <option value="instagram">Instagram</option>
                <option value="tiktok">TikTok</option>
                <option value="x">X / Twitter</option>
              </select>
              <input
                type="text"
                required
                value={rKeyword}
                onChange={(e) => setRKeyword(e.target.value)}
                placeholder="Trigger keyword (e.g. GUIDE)"
                className="rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-2 font-mono text-xs uppercase focus:border-[#1E2330] focus:bg-white focus:outline-none"
              />
            </div>
            <input
              type="text"
              required
              value={rReply}
              onChange={(e) => setRReply(e.target.value)}
              placeholder="Instant DM reply message with your Linkleaf URL…"
              className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 text-sm focus:border-[#1E2330] focus:bg-white focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-full bg-[#1E2330] px-5 py-2 text-xs font-semibold text-white"
              >
                Save rule
              </button>
            </div>
          </form>

          {autoReplies.length > 0 && (
            <div className="space-y-2.5">
              {autoReplies.map((rule) => (
                <div
                  key={rule.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5DDD0] bg-white p-4 shadow-xs"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="rounded-full bg-[#E9C0E9] px-2.5 py-0.5 font-mono font-semibold text-[#1E2330]">
                        {rule.keyword}
                      </span>
                      <span className="capitalize text-[#6B6358]">
                        {rule.platform}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-[#1E2330]">{rule.replyText}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeReplies(autoReplies.filter((r) => r.id !== rule.id))
                    }
                    className="rounded-full p-1.5 text-[#8C6D68] hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
