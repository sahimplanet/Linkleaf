"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpRight, ExternalLink, Globe, Loader2, X } from "lucide-react";
import type { ButtonStyle, LinkPreviewMeta, ThemeId, ThemeOverrides } from "@/lib/types";
import { getButtonRadius, getTheme } from "@/lib/themes";
import { AutoFaviconBadge, detectPlatformFromUrl } from "./auto-favicon";

interface LinkPreviewModalProps {
  open: boolean;
  onClose: () => void;
  url: string;
  title: string;
  description?: string;
  icon?: string;
  themeId: ThemeId;
  buttonStyle: ButtonStyle;
  themeOverrides?: ThemeOverrides;
}

export function LinkPreviewModal({
  open,
  onClose,
  url,
  title,
  description = "",
  icon = "link",
  themeId,
  buttonStyle,
  themeOverrides,
}: LinkPreviewModalProps) {
  const [result, setResult] = useState<{
    forUrl: string;
    meta: LinkPreviewMeta | null;
  }>({ forUrl: "", meta: null });

  const baseTheme = getTheme(themeId);
  const theme = {
    ...baseTheme,
    accentSwatch: themeOverrides?.accentSwatch || baseTheme.accentSwatch,
    cardBg: themeOverrides?.cardBg || baseTheme.cardBg,
    textPrimary: themeOverrides?.textPrimary || baseTheme.textPrimary,
    pageBg: themeOverrides?.pageBg || baseTheme.pageBg,
  };
  const radius = getButtonRadius(buttonStyle);
  const isMailto = url.startsWith("mailto:");
  const loading = open && Boolean(url) && !isMailto && result.forUrl !== url;
  const meta = result.forUrl === url ? result.meta : null;

  useEffect(() => {
    if (!open || !url || isMailto) {
      return;
    }

    let cancelled = false;

    fetch(`/api/link-preview?url=${encodeURIComponent(url)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: LinkPreviewMeta | null) => {
        if (!cancelled) {
          setResult({ forUrl: url, meta: data });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResult({ forUrl: url, meta: null });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, url, isMailto]);

  if (!open) return null;

  let domainLabel = url;
  try {
    domainLabel = url.startsWith("mailto:")
      ? url.replace(/^mailto:/i, "")
      : new URL(url.startsWith("http") ? url : `https://${url}`).hostname.replace(
          /^www\./,
          ""
        );
  } catch {
    domainLabel = url;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="link-preview-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl border border-[#E5DDD0] bg-[#FAF8F4] p-6 text-[#1D1B18] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="link-preview-title" className="font-serif text-xl font-semibold">
              Link preview
            </h2>
            <p className="mt-0.5 truncate font-mono text-xs text-[#6B6358]">
              {domainLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="rounded-full p-1.5 text-[#6B6358] transition-colors hover:bg-[#EAE4D8] hover:text-[#1D1B18]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Profile button preview */}
        <div className="mt-5">
          <div className="mb-2 text-[11px] font-medium uppercase tracking-wider text-[#7A7165]">
            On your profile ({theme.name})
          </div>
          <div
            className="rounded-2xl border p-4"
            style={{
              backgroundColor: theme.pageBg,
              borderColor: theme.cardBorder,
            }}
          >
            <div
              className="flex items-center justify-between gap-3 border px-4 py-3.5"
              style={{
                borderRadius: radius,
                backgroundColor: theme.cardBg,
                borderColor:
                  buttonStyle === "shadow" ? theme.shadowColor : theme.cardBorder,
                borderWidth: buttonStyle === "shadow" ? "1.5px" : "1px",
                boxShadow:
                  buttonStyle === "shadow"
                    ? `3px 3px 0px ${theme.shadowColor}`
                    : "0 1px 2px rgba(0,0,0,0.03)",
                color: theme.textPrimary,
              }}
            >
              <div className="flex min-w-0 items-center gap-3">
                <AutoFaviconBadge
                  url={url}
                  fallbackIcon={icon}
                  size="md"
                  rounded={buttonStyle === "pill" ? "9999px" : "10px"}
                  defaultBg={theme.iconBg}
                  defaultColor={theme.accentSwatch}
                />
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{title || "Untitled link"}</div>
                  {description && (
                    <div
                      className="truncate text-xs"
                      style={{ color: theme.cardSubtext }}
                    >
                      {description}
                    </div>
                  )}
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 opacity-60" />
            </div>
          </div>
        </div>

        {/* Rich destination preview */}
        <div className="mt-5">
          <div className="mb-2 text-[11px] font-medium uppercase tracking-wider text-[#7A7165]">
            Destination snapshot
          </div>

          {url.startsWith("mailto:") ? (
            <div className="rounded-2xl border border-[#E5DDD0] bg-white p-4 text-sm text-[#4B443B]">
              Opens the visitor&apos;s default mail client addressed to{" "}
              <span className="font-mono font-medium text-[#1D3C2E]">{domainLabel}</span>.
            </div>
          ) : loading ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#E5DDD0] bg-white p-8 text-xs text-[#6B6358]">
              <Loader2 className="h-4 w-4 animate-spin text-[#1D3C2E]" />
              Fetching destination preview…
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[#E5DDD0] bg-white">
              {meta?.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={meta.image}
                  alt={meta.title || domainLabel}
                  className="h-40 w-full border-b border-[#EFEAE0] object-cover"
                />
              )}
              <div className="p-4">
                <div className="flex items-center gap-2 text-xs text-[#6B6358]">
                  {(() => {
                    const detected = detectPlatformFromUrl(url);
                    if (detected) {
                      return (
                        <AutoFaviconBadge
                          url={url}
                          fallbackIcon={icon}
                          size="sm"
                          rounded="8px"
                        />
                      );
                    }
                    if (meta?.favicon) {
                      return (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={meta.favicon}
                          alt=""
                          className="h-4 w-4 rounded-xs"
                        />
                      );
                    }
                    return <Globe className="h-3.5 w-3.5" />;
                  })()}
                  <span className="truncate font-mono">{meta?.domain || domainLabel}</span>
                </div>
                <div className="mt-1.5 text-sm font-semibold text-[#1D1B18]">
                  {meta?.title || title || domainLabel}
                </div>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#615A50]">
                  {meta?.description || description || "No preview description returned by destination site."}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#DFD6C7] bg-white px-4 py-2 text-xs font-medium text-[#4B443B] hover:bg-[#EFEAE0]"
          >
            Close
          </button>
          <a
            href={url}
            target={url.startsWith("mailto:") ? undefined : "_blank"}
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1D3C2E] px-4 py-2 text-xs font-medium text-white hover:bg-[#27513E]"
          >
            Open link
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
