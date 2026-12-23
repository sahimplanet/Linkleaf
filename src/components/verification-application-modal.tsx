"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  BadgeCheck,
  CheckCircle2,
  Loader2,
  Send,
  X,
} from "lucide-react";
import type { VerificationApplication } from "@/lib/types";
import {
  calculateAgeFromDob,
  isMatchingPlatformUrl,
  validateTeenAge14to18,
} from "@/lib/age-validation";
import { normalizeUrl } from "@/lib/validation";
import { AutoFaviconBadge } from "./auto-favicon";

interface VerificationApplicationModalProps {
  open: boolean;
  onClose: () => void;
  existing: VerificationApplication | null;
  defaultFullName?: string;
  username: string;
  supabaseConfigured: boolean;
  onSubmitApplication: (app: VerificationApplication) => Promise<void>;
}

function parseFollowerCount(raw: string): number {
  const cleaned = raw.trim().toLowerCase().replace(/,/g, "").replace(/\s+/g, "");
  if (!cleaned) return 0;
  const match = cleaned.match(/^(\d+(?:\.\d+)?)([km]?)\+?$/);
  if (!match) return 0;
  const base = Number.parseFloat(match[1]);
  const suffix = match[2];
  if (suffix === "m") return Math.round(base * 1_000_000);
  if (suffix === "k") return Math.round(base * 1_000);
  return Math.round(base);
}

const MIN_FOLLOWERS = 10_000;

export function VerificationApplicationModal({
  open,
  onClose,
  existing,
  defaultFullName = "",
  username,
  supabaseConfigured,
  onSubmitApplication,
}: VerificationApplicationModalProps) {
  const [editing, setEditing] = useState(!existing || existing.status !== "pending");
  const [fullName, setFullName] = useState(existing?.fullName ?? defaultFullName);
  const [dateOfBirth, setDateOfBirth] = useState(existing?.dateOfBirth ?? "");
  const [tiktokUrl, setTiktokUrl] = useState(existing?.tiktokUrl ?? "");
  const [tiktokFollowers, setTiktokFollowers] = useState(
    existing?.tiktokFollowers ?? ""
  );
  const [instagramUrl, setInstagramUrl] = useState(existing?.instagramUrl ?? "");
  const [instagramFollowers, setInstagramFollowers] = useState(
    existing?.instagramFollowers ?? ""
  );
  const [facebookUrl, setFacebookUrl] = useState(existing?.facebookUrl ?? "");
  const [facebookFollowers, setFacebookFollowers] = useState(
    existing?.facebookFollowers ?? ""
  );
  const [youtubeUrl, setYoutubeUrl] = useState(existing?.youtubeUrl ?? "");
  const [youtubeSubscribers, setYoutubeSubscribers] = useState(
    existing?.youtubeSubscribers ?? ""
  );
  const [reason, setReason] = useState(existing?.reason ?? "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const detectedAge = calculateAgeFromDob(dateOfBirth);
  const showSummary = existing?.status === "pending" && !editing;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    const dobErr = validateTeenAge14to18(dateOfBirth);
    if (dobErr) {
      setError(dobErr);
      return;
    }

    if (!tiktokUrl.trim()) {
      setError("Your TikTok profile link is required to apply for verification.");
      return;
    }
    if (!isMatchingPlatformUrl(tiktokUrl, ["tiktok.com", "vm.tiktok.com"])) {
      setError("Please enter a valid TikTok link (e.g. https://tiktok.com/@yourhandle).");
      return;
    }

    if (
      instagramUrl.trim() &&
      !isMatchingPlatformUrl(instagramUrl, ["instagram.com", "instagr.am"])
    ) {
      setError("Please enter a valid Instagram link or leave it blank.");
      return;
    }

    if (
      facebookUrl.trim() &&
      !isMatchingPlatformUrl(facebookUrl, ["facebook.com", "fb.com", "fb.watch"])
    ) {
      setError("Please enter a valid Facebook link or leave it blank.");
      return;
    }

    if (
      youtubeUrl.trim() &&
      !isMatchingPlatformUrl(youtubeUrl, ["youtube.com", "youtu.be"])
    ) {
      setError("Please enter a valid YouTube link or leave it blank.");
      return;
    }

    const counts = [
      { label: "TikTok", count: parseFollowerCount(tiktokFollowers), hasUrl: Boolean(tiktokUrl.trim()) },
      { label: "Instagram", count: parseFollowerCount(instagramFollowers), hasUrl: Boolean(instagramUrl.trim()) },
      { label: "Facebook", count: parseFollowerCount(facebookFollowers), hasUrl: Boolean(facebookUrl.trim()) },
      { label: "YouTube", count: parseFollowerCount(youtubeSubscribers), hasUrl: Boolean(youtubeUrl.trim()) },
    ];

    const meets10k = counts.some((entry) => entry.hasUrl && entry.count >= MIN_FOLLOWERS);
    if (!meets10k) {
      setError(
        "At least one linked social account (TikTok, Instagram, Facebook, or YouTube) must have 10,000+ followers or subscribers (e.g. 10k or 12500)."
      );
      return;
    }

    if (reason.trim().length < 15) {
      setError(
        "Please explain why you want the blue verification badge (at least 15 characters)."
      );
      return;
    }

    const payload: VerificationApplication = {
      fullName: fullName.trim(),
      dateOfBirth,
      tiktokUrl: normalizeUrl(tiktokUrl),
      tiktokFollowers: tiktokFollowers.trim(),
      instagramUrl: instagramUrl.trim() ? normalizeUrl(instagramUrl) : "",
      instagramFollowers: instagramFollowers.trim(),
      facebookUrl: facebookUrl.trim() ? normalizeUrl(facebookUrl) : "",
      facebookFollowers: facebookFollowers.trim(),
      youtubeUrl: youtubeUrl.trim() ? normalizeUrl(youtubeUrl) : "",
      youtubeSubscribers: youtubeSubscribers.trim(),
      reason: reason.trim(),
      status: "pending",
      submittedAt: new Date().toISOString(),
    };

    setSubmitting(true);
    try {
      await onSubmitApplication(payload);
      setEditing(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not submit your application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="verify-app-title"
      onClick={onClose}
    >
      <div
        className="my-auto w-full max-w-xl overflow-hidden rounded-3xl border border-[#E5DDD0] bg-[#FAF8F4] text-[#1D1B18] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#EAE4D8] bg-white px-6 py-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EFF8FF]">
              <BadgeCheck className="h-6 w-6 text-[#1D9BF0]" />
            </div>
            <div>
              <h2
                id="verify-app-title"
                className="font-serif text-xl font-semibold text-[#1E2330]"
              >
                Apply for blue verification badge
              </h2>
              <p className="mt-0.5 text-xs text-[#615A50]">
                Submit your details for @{username}. Only creators aged 14–18 with
                10k+ followers or subscribers qualify.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close application modal"
            className="rounded-full p-1.5 text-[#6B6358] transition-colors hover:bg-[#EAE4D8]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto p-6">
          {showSummary && existing ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-2xl border border-[#B6DDFB] bg-[#EFF8FF] p-4 text-[#0F4C75]">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1D9BF0]" />
                <div>
                  <div className="text-sm font-semibold">
                    Application submitted — pending review
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#1A5D8C]">
                    Your blue badge stays off until{" "}
                    <code className="rounded bg-white/70 px-1 font-mono text-[11px]">
                      profiles.verified
                    </code>{" "}
                    is approved in the database
                    {supabaseConfigured ? " (Supabase)" : ""}.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 rounded-2xl border border-[#E5DDD0] bg-white p-4 text-xs">
                <div className="flex justify-between gap-2 border-b border-[#F2ECE2] pb-2">
                  <span className="text-[#6B6358]">Full name</span>
                  <span className="font-semibold text-[#1E2330]">
                    {existing.fullName}
                  </span>
                </div>
                <div className="flex justify-between gap-2 border-b border-[#F2ECE2] pb-2">
                  <span className="text-[#6B6358]">Date of birth</span>
                  <span className="font-mono text-[#1E2330]">
                    {existing.dateOfBirth}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 border-b border-[#F2ECE2] pb-2">
                  <span className="text-[#6B6358]">TikTok (required)</span>
                  <span className="truncate font-mono text-[#1E2330]">
                    {existing.tiktokUrl}
                    {existing.tiktokFollowers ? ` (${existing.tiktokFollowers})` : ""}
                  </span>
                </div>
                {existing.instagramUrl && (
                  <div className="flex justify-between gap-2 border-b border-[#F2ECE2] pb-2">
                    <span className="text-[#6B6358]">Instagram</span>
                    <span className="truncate font-mono text-[#1E2330]">
                      {existing.instagramUrl}
                      {existing.instagramFollowers
                        ? ` (${existing.instagramFollowers})`
                        : ""}
                    </span>
                  </div>
                )}
                {existing.facebookUrl && (
                  <div className="flex justify-between gap-2 border-b border-[#F2ECE2] pb-2">
                    <span className="text-[#6B6358]">Facebook</span>
                    <span className="truncate font-mono text-[#1E2330]">
                      {existing.facebookUrl}
                      {existing.facebookFollowers
                        ? ` (${existing.facebookFollowers})`
                        : ""}
                    </span>
                  </div>
                )}
                {existing.youtubeUrl && (
                  <div className="flex justify-between gap-2 border-b border-[#F2ECE2] pb-2">
                    <span className="text-[#6B6358]">YouTube</span>
                    <span className="truncate font-mono text-[#1E2330]">
                      {existing.youtubeUrl}
                      {existing.youtubeSubscribers
                        ? ` (${existing.youtubeSubscribers})`
                        : ""}
                    </span>
                  </div>
                )}
                <div>
                  <span className="block text-[#6B6358]">
                    Why you want verification
                  </span>
                  <p className="mt-1 leading-relaxed text-[#1E2330]">
                    {existing.reason}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="rounded-full border border-[#DFD6C7] bg-white px-4 py-2 text-xs font-medium text-[#1E2330] hover:bg-[#EFEAE0]"
                >
                  Edit application
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full bg-[#1E2330] px-5 py-2 text-xs font-semibold text-white hover:bg-[#31384A]"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#4B443B]">
                    Full name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your legal or creator full name"
                    className="w-full rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2 text-sm focus:border-[#1D9BF0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#4B443B]">
                    Date of birth (14–18 only) <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2 text-sm focus:border-[#1D9BF0] focus:outline-none"
                  />
                  {dateOfBirth && detectedAge !== null && (
                    <p
                      className={`mt-1 text-[11px] font-medium ${
                        detectedAge >= 14 && detectedAge <= 18
                          ? "text-emerald-700"
                          : "text-red-700"
                      }`}
                    >
                      Age: {detectedAge}{" "}
                      {detectedAge >= 14 && detectedAge <= 18
                        ? "— eligible"
                        : "— must be 14 to 18"}
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E5DDD0] bg-white p-4 space-y-3">
                <div>
                  <h3 className="text-xs font-semibold text-[#1E2330]">
                    Social accounts (10k+ followers or subscribers)
                  </h3>
                  <p className="mt-0.5 text-[11px] text-[#6B6358]">
                    Your TikTok link is required. At least one account below must
                    have 10,000+ followers or subscribers.
                  </p>
                </div>

                {/* TikTok (Required) */}
                <div className="grid items-center gap-2 sm:grid-cols-[auto_1fr_130px]">
                  <AutoFaviconBadge
                    url={tiktokUrl || "https://tiktok.com"}
                    size="sm"
                    rounded="10px"
                  />
                  <div>
                    <label className="mb-0.5 block text-[11px] font-medium text-[#4B443B]">
                      TikTok link <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={tiktokUrl}
                      onChange={(e) => setTiktokUrl(e.target.value)}
                      placeholder="https://tiktok.com/@yourhandle"
                      className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-1.5 font-mono text-xs focus:border-[#1D9BF0] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-0.5 block text-[11px] font-medium text-[#4B443B]">
                      Followers
                    </label>
                    <input
                      type="text"
                      value={tiktokFollowers}
                      onChange={(e) => setTiktokFollowers(e.target.value)}
                      placeholder="e.g. 12.5k"
                      className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-1.5 text-xs focus:border-[#1D9BF0] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Instagram */}
                <div className="grid items-center gap-2 sm:grid-cols-[auto_1fr_130px]">
                  <AutoFaviconBadge
                    url={instagramUrl || "https://instagram.com"}
                    size="sm"
                    rounded="10px"
                  />
                  <div>
                    <label className="mb-0.5 block text-[11px] font-medium text-[#4B443B]">
                      Instagram link
                    </label>
                    <input
                      type="text"
                      value={instagramUrl}
                      onChange={(e) => setInstagramUrl(e.target.value)}
                      placeholder="https://instagram.com/yourhandle"
                      className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-1.5 font-mono text-xs focus:border-[#1D9BF0] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-0.5 block text-[11px] font-medium text-[#4B443B]">
                      Followers
                    </label>
                    <input
                      type="text"
                      value={instagramFollowers}
                      onChange={(e) => setInstagramFollowers(e.target.value)}
                      placeholder="e.g. 10k"
                      className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-1.5 text-xs focus:border-[#1D9BF0] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Facebook */}
                <div className="grid items-center gap-2 sm:grid-cols-[auto_1fr_130px]">
                  <AutoFaviconBadge
                    url={facebookUrl || "https://facebook.com"}
                    size="sm"
                    rounded="10px"
                  />
                  <div>
                    <label className="mb-0.5 block text-[11px] font-medium text-[#4B443B]">
                      Facebook link
                    </label>
                    <input
                      type="text"
                      value={facebookUrl}
                      onChange={(e) => setFacebookUrl(e.target.value)}
                      placeholder="https://facebook.com/yourpage"
                      className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-1.5 font-mono text-xs focus:border-[#1D9BF0] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-0.5 block text-[11px] font-medium text-[#4B443B]">
                      Followers
                    </label>
                    <input
                      type="text"
                      value={facebookFollowers}
                      onChange={(e) => setFacebookFollowers(e.target.value)}
                      placeholder="e.g. 10k"
                      className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-1.5 text-xs focus:border-[#1D9BF0] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* YouTube */}
                <div className="grid items-center gap-2 sm:grid-cols-[auto_1fr_130px]">
                  <AutoFaviconBadge
                    url={youtubeUrl || "https://youtube.com"}
                    size="sm"
                    rounded="10px"
                  />
                  <div>
                    <label className="mb-0.5 block text-[11px] font-medium text-[#4B443B]">
                      YouTube link
                    </label>
                    <input
                      type="text"
                      value={youtubeUrl}
                      onChange={(e) => setYoutubeUrl(e.target.value)}
                      placeholder="https://youtube.com/@yourchannel"
                      className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-1.5 font-mono text-xs focus:border-[#1D9BF0] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-0.5 block text-[11px] font-medium text-[#4B443B]">
                      Subscribers
                    </label>
                    <input
                      type="text"
                      value={youtubeSubscribers}
                      onChange={(e) => setYoutubeSubscribers(e.target.value)}
                      placeholder="e.g. 10k"
                      className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-1.5 text-xs focus:border-[#1D9BF0] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#4B443B]">
                  Why do you want the blue verification badge?{" "}
                  <span className="text-red-600">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  maxLength={600}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Tell our review team why you want to be verified on Linkleaf…"
                  className="w-full rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2 text-sm focus:border-[#1D9BF0] focus:outline-none"
                />
                <div className="mt-1 text-right text-[10px] text-[#7A7165]">
                  {reason.trim().length}/600
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-[#DFD6C7] bg-white px-4 py-2 text-xs font-medium text-[#4B443B] hover:bg-[#EFEAE0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1D9BF0] px-5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1788D4] disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  Submit application
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
