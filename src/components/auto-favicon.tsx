"use client";

import React, { useState } from "react";
import { LinkIcon } from "./icons";

export interface DetectedPlatform {
  id: string;
  label: string;
  domain: string;
  bg: string;
  fg: string;
}

const PLATFORM_RULES: Array<{
  id: string;
  label: string;
  hosts: string[];
  bg: string;
  fg: string;
}> = [
  { id: "facebook", label: "Facebook", hosts: ["facebook.com", "fb.com", "fb.watch"], bg: "#1877F2", fg: "#FFFFFF" },
  { id: "tiktok", label: "TikTok", hosts: ["tiktok.com", "vm.tiktok.com"], bg: "#111111", fg: "#FFFFFF" },
  { id: "instagram", label: "Instagram", hosts: ["instagram.com", "instagr.am"], bg: "#E1306C", fg: "#FFFFFF" },
  { id: "youtube", label: "YouTube", hosts: ["youtube.com", "youtu.be"], bg: "#FF0000", fg: "#FFFFFF" },
  { id: "x", label: "X", hosts: ["x.com", "twitter.com"], bg: "#111111", fg: "#FFFFFF" },
  { id: "linkedin", label: "LinkedIn", hosts: ["linkedin.com"], bg: "#0A66C2", fg: "#FFFFFF" },
  { id: "github", label: "GitHub", hosts: ["github.com"], bg: "#24292F", fg: "#FFFFFF" },
  { id: "spotify", label: "Spotify", hosts: ["spotify.com", "open.spotify.com"], bg: "#1DB954", fg: "#FFFFFF" },
  { id: "whatsapp", label: "WhatsApp", hosts: ["wa.me", "whatsapp.com"], bg: "#25D366", fg: "#FFFFFF" },
  { id: "threads", label: "Threads", hosts: ["threads.net"], bg: "#111111", fg: "#FFFFFF" },
  { id: "telegram", label: "Telegram", hosts: ["t.me", "telegram.org", "telegram.me"], bg: "#26A5E4", fg: "#FFFFFF" },
  { id: "discord", label: "Discord", hosts: ["discord.gg", "discord.com"], bg: "#5865F2", fg: "#FFFFFF" },
  { id: "twitch", label: "Twitch", hosts: ["twitch.tv"], bg: "#9146FF", fg: "#FFFFFF" },
  { id: "snapchat", label: "Snapchat", hosts: ["snapchat.com"], bg: "#FFFC00", fg: "#111111" },
  { id: "pinterest", label: "Pinterest", hosts: ["pinterest.com", "pin.it"], bg: "#E60023", fg: "#FFFFFF" },
  { id: "reddit", label: "Reddit", hosts: ["reddit.com"], bg: "#FF4500", fg: "#FFFFFF" },
];

export function extractDomain(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.startsWith("mailto:")) return "";
  try {
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    return new URL(withProto).hostname.toLowerCase().replace(/^www\.|^m\./, "");
  } catch {
    return "";
  }
}

export function detectPlatformFromUrl(rawUrl: string): DetectedPlatform | null {
  const domain = extractDomain(rawUrl);
  if (!domain) return null;
  for (const rule of PLATFORM_RULES) {
    if (rule.hosts.some((h) => domain === h || domain.endsWith(`.${h}`))) {
      return {
        id: rule.id,
        label: rule.label,
        domain,
        bg: rule.bg,
        fg: rule.fg,
      };
    }
  }
  return null;
}

export function getGoogleFaviconUrl(rawUrl: string): string | null {
  const domain = extractDomain(rawUrl);
  if (!domain || !domain.includes(".")) return null;
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`;
}

function BrandGlyph({ id, className }: { id: string; className: string }) {
  switch (id) {
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.55c0-.93.26-1.56 1.59-1.56h1.7V4.12c-.29-.04-1.3-.12-2.47-.12-2.44 0-4.12 1.49-4.12 4.23v2.37H7.44v3.2H10.2V22h3.3z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M23.5 6.2a3 3 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.56A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.12 2.14c1.88.56 9.38.56 9.38.56s7.5 0 9.38-.56a3 3 0 0 0 2.12-2.14A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z" />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      );
    case "github":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.5.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.5 9.5 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.94.36.31.68.92.68 1.86v2.75c0 .27.18.58.69.48A10 10 0 0 0 22 12c0-5.52-4.48-10-10-10z" />
        </svg>
      );
    case "spotify":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.58 14.42a.62.62 0 0 1-.86.2c-2.35-1.44-5.31-1.76-8.8-.96a.62.62 0 0 1-.28-1.22c3.82-.87 7.1-.5 9.74 1.12.29.18.38.57.2.86zm1.22-2.72a.78.78 0 0 1-1.07.26c-2.69-1.65-6.79-2.13-9.96-1.17a.78.78 0 0 1-.45-1.49c3.63-1.1 8.14-.57 11.22 1.33.36.22.48.7.26 1.07zm.11-2.83C14.7 8.95 9.38 8.77 6.3 9.7a.93.93 0 1 1-.54-1.79c3.53-1.07 9.4-.86 13.11 1.34a.93.93 0 0 1-.96 1.62z" />
        </svg>
      );
    default:
      return (
        <span className="font-sans text-[11px] font-bold uppercase leading-none">
          {id.slice(0, 1)}
        </span>
      );
  }
}

export function AutoFaviconBadge({
  url,
  fallbackIcon = "link",
  size = "md",
  rounded = "10px",
  defaultBg,
  defaultColor,
}: {
  url: string;
  fallbackIcon?: string;
  size?: "sm" | "md";
  rounded?: string;
  defaultBg?: string;
  defaultColor?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const platform = detectPlatformFromUrl(url);
  const faviconUrl = !platform ? getGoogleFaviconUrl(url) : null;
  const boxClass = size === "sm" ? "h-9 w-9" : "h-10 w-10";
  const iconClass = size === "sm" ? "h-4 w-4" : "h-[18px] w-[18px]";

  if (platform) {
    return (
      <div
        className={`flex ${boxClass} shrink-0 items-center justify-center shadow-xs transition-transform group-hover:scale-105`}
        style={{
          borderRadius: rounded,
          background:
            platform.id === "instagram"
              ? "linear-gradient(135deg, #F58529 0%, #DD2A7B 52%, #8134AF 100%)"
              : platform.bg,
          color: platform.fg,
        }}
        title={platform.label}
      >
        <BrandGlyph id={platform.id} className={iconClass} />
      </div>
    );
  }

  if (faviconUrl && !imgFailed) {
    return (
      <div
        className={`flex ${boxClass} shrink-0 items-center justify-center overflow-hidden border border-black/5 bg-white shadow-xs transition-transform group-hover:scale-105`}
        style={{ borderRadius: rounded }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={faviconUrl}
          alt=""
          className="h-5 w-5 rounded-xs object-contain"
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  return (
    <div
      className={`flex ${boxClass} shrink-0 items-center justify-center transition-transform group-hover:scale-105`}
      style={{
        borderRadius: rounded,
        backgroundColor: defaultBg ?? "#F0ECE2",
        color: defaultColor ?? "#2F5D46",
      }}
    >
      <LinkIcon name={fallbackIcon} className={iconClass} />
    </div>
  );
}
