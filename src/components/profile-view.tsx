"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, MapPin, Share2 } from "lucide-react";
import type { LinkItem, Profile, SocialLink } from "@/lib/types";
import { getButtonRadius, getTheme } from "@/lib/themes";
import { getInitials } from "@/lib/validation";
import { LinkIcon, LinkleafLogo, SocialIcon } from "./icons";
import { ShareModal } from "./share-modal";

interface ProfileViewProps {
  profile: Profile;
  links: LinkItem[];
  socials: SocialLink[];
  /** True inside editor phone mockup or landing demo (disables click tracking & full-page chrome) */
  preview?: boolean;
  /** Optional public URL used by the Share/QR modal */
  shareUrl?: string;
}

export function ProfileView({
  profile,
  links,
  socials,
  preview = false,
  shareUrl,
}: ProfileViewProps) {
  const [shareOpen, setShareOpen] = useState(false);
  const theme = getTheme(profile.theme);
  const radius = getButtonRadius(profile.button_style);
  const isOffsetShadow = profile.button_style === "shadow";
  const visibleLinks = links.filter((l) => l.is_active);
  const displayName = profile.display_name.trim() || `@${profile.username}`;
  const initials = getInitials(displayName, profile.username);

  const handleTrackClick = (link: LinkItem) => {
    if (preview) return;
    try {
      const endpoint = `/api/links/${encodeURIComponent(link.id)}/click`;
      const payload = JSON.stringify({
        referrer: typeof document !== "undefined" ? document.referrer : "",
      });
      if (typeof navigator !== "undefined" && navigator.sendBeacon) {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon(endpoint, blob);
      } else {
        void fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        });
      }
    } catch {
      // Never block outbound navigation if analytics fails.
    }
  };

  const resolvedShareUrl =
    shareUrl ||
    (typeof window !== "undefined"
      ? `${window.location.origin}/${profile.username}`
      : `/${profile.username}`);

  return (
    <div
      className={
        preview
          ? "relative flex min-h-full w-full flex-col justify-between px-5 py-8 transition-colors duration-300"
          : "relative flex min-h-screen w-full flex-col justify-between px-4 py-10 sm:px-6 sm:py-14 transition-colors duration-300"
      }
      style={{
        backgroundColor: theme.pageBg,
        backgroundImage: theme.pageBgStyle,
        color: theme.textPrimary,
      }}
    >
      <div className={preview ? "mx-auto w-full" : "mx-auto w-full max-w-[560px]"}>
        {/* Top share button */}
        <div className="mb-4 flex items-center justify-end">
          {!preview ? (
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              aria-label="Share profile"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border transition-transform hover:scale-105 active:scale-95"
              style={{
                backgroundColor: theme.badgeBg,
                borderColor: theme.cardBorder,
                color: theme.textPrimary,
              }}
            >
              <Share2 className="h-4 w-4" />
            </button>
          ) : (
            <div
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border"
              style={{
                backgroundColor: theme.badgeBg,
                borderColor: theme.cardBorder,
                color: theme.textSecondary,
              }}
            >
              <Share2 className="h-3.5 w-3.5" />
            </div>
          )}
        </div>

        {/* Profile Header */}
        <header className="flex flex-col items-center text-center">
          <div
            className="relative mb-4 overflow-hidden rounded-full border-2 shadow-sm transition-all"
            style={{
              width: preview ? 80 : 96,
              height: preview ? 80 : 96,
              borderColor: theme.cardBorder,
              backgroundColor: theme.iconBg,
              color: theme.iconText,
            }}
          >
            {profile.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatar_url}
                alt={displayName}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-serif text-2xl font-semibold">
                {initials}
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-1.5">
            <h1
              className={
                preview
                  ? "font-serif text-xl font-semibold tracking-tight"
                  : "font-serif text-2xl font-semibold tracking-tight sm:text-[28px]"
              }
              style={{ color: theme.textPrimary }}
            >
              {displayName}
            </h1>
            {profile.verified && (
              <BadgeCheck
                className="h-5 w-5 shrink-0"
                style={{ color: theme.accentSwatch }}
                aria-label="Verified profile"
              />
            )}
          </div>

          <p
            className="mt-1 font-mono text-xs tracking-tight"
            style={{ color: theme.textSecondary }}
          >
            @{profile.username}
          </p>

          {profile.location?.trim() && (
            <span
              className="mt-2.5 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium"
              style={{
                backgroundColor: theme.pillBg,
                color: theme.pillText,
              }}
            >
              <MapPin className="h-3 w-3" />
              {profile.location.trim()}
            </span>
          )}

          {profile.bio?.trim() && (
            <p
              className={
                preview
                  ? "mt-3 max-w-[260px] text-[13px] leading-relaxed whitespace-pre-line"
                  : "mt-4 max-w-[440px] text-sm leading-relaxed whitespace-pre-line sm:text-[15px]"
              }
              style={{ color: theme.textSecondary }}
            >
              {profile.bio.trim()}
            </p>
          )}

          {/* Social links bar */}
          {socials.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              {socials.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target={social.url.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  onClick={preview ? (e) => e.preventDefault() : undefined}
                  aria-label={social.platform}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border transition-transform hover:-translate-y-0.5 hover:scale-105"
                  style={{
                    backgroundColor: theme.socialBg,
                    borderColor: theme.cardBorder,
                    color: theme.socialText,
                  }}
                >
                  <SocialIcon platform={social.platform} className="h-4 w-4" />
                </a>
              ))}
            </div>
          )}
        </header>

        {/* Link cards */}
        <section className={preview ? "mt-6 space-y-2.5" : "mt-8 space-y-3.5"} aria-label="Links">
          {visibleLinks.length === 0 ? (
            <div
              className="border border-dashed px-6 py-8 text-center text-sm"
              style={{
                borderRadius: radius,
                borderColor: theme.cardBorder,
                color: theme.textSecondary,
                backgroundColor: theme.badgeBg,
              }}
            >
              {preview
                ? "Your active links will appear here."
                : "No links published yet."}
            </div>
          ) : (
            visibleLinks.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target={link.url.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (preview) {
                    e.preventDefault();
                    return;
                  }
                  handleTrackClick(link);
                }}
                className={`group flex items-center justify-between gap-3 border transition-all duration-200 ${
                  preview ? "px-3.5 py-3" : "px-4 py-3.5 sm:px-5 sm:py-4"
                } ${
                  isOffsetShadow
                    ? "hover:-translate-x-0.5 hover:-translate-y-0.5"
                    : "hover:-translate-y-0.5 hover:shadow-md"
                }`}
                style={{
                  borderRadius: radius,
                  backgroundColor: theme.cardBg,
                  borderColor: isOffsetShadow
                    ? theme.shadowColor
                    : theme.cardBorder,
                  borderWidth: isOffsetShadow ? "1.5px" : "1px",
                  boxShadow: isOffsetShadow
                    ? `3px 3px 0px ${theme.shadowColor}`
                    : "0 1px 2px rgba(0,0,0,0.03)",
                  color: theme.cardText,
                }}
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div
                    className={`flex shrink-0 items-center justify-center transition-transform group-hover:scale-105 ${
                      preview ? "h-9 w-9" : "h-10 w-10"
                    }`}
                    style={{
                      borderRadius:
                        profile.button_style === "pill" ? "9999px" : "10px",
                      backgroundColor: theme.iconBg,
                      color: theme.iconText,
                    }}
                  >
                    <LinkIcon
                      name={link.icon}
                      className={preview ? "h-4 w-4" : "h-[18px] w-[18px]"}
                    />
                  </div>
                  <div className="min-w-0 text-left">
                    <div
                      className={`truncate font-medium ${
                        preview ? "text-[13px]" : "text-[15px]"
                      }`}
                    >
                      {link.title}
                    </div>
                    {link.description?.trim() && (
                      <div
                        className={`truncate ${
                          preview ? "text-[11px]" : "text-xs"
                        }`}
                        style={{ color: theme.cardSubtext }}
                      >
                        {link.description.trim()}
                      </div>
                    )}
                  </div>
                </div>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 opacity-50 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                  style={{ color: theme.cardSubtext }}
                />
              </a>
            ))
          )}
        </section>
      </div>

      {/* Footer badge */}
      <footer className="mt-10 flex justify-center">
        {preview ? (
          <div
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium"
            style={{
              backgroundColor: theme.badgeBg,
              borderColor: theme.cardBorder,
              color: theme.badgeText,
            }}
          >
            <LinkleafLogo className="h-3.5 w-3.5" />
            <span>linkleaf</span>
          </div>
        ) : (
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium backdrop-blur-sm transition-transform hover:scale-105"
            style={{
              backgroundColor: theme.badgeBg,
              borderColor: theme.cardBorder,
              color: theme.badgeText,
            }}
          >
            <LinkleafLogo className="h-4 w-4" />
            <span>Create your Linkleaf</span>
          </Link>
        )}
      </footer>

      {!preview && (
        <ShareModal
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          url={resolvedShareUrl}
          username={profile.username}
          displayName={displayName}
        />
      )}
    </div>
  );
}
