"use client";

import React, { useState } from "react";
import { Check, Copy, Play, RotateCcw, Shuffle } from "lucide-react";
import type { DisplayAnimation, ThemeId, ThemeOverrides } from "@/lib/types";
import { getContrastRatio, getTheme, REMIX_PALETTES } from "@/lib/themes";

interface ThemeVisualizerProps {
  themeId: ThemeId;
  overrides: ThemeOverrides;
  animation: DisplayAnimation;
  onChangeOverrides: (next: ThemeOverrides) => void;
  onReplayAnimation: () => void;
}

export function ThemeVisualizer({
  themeId,
  overrides,
  animation,
  onChangeOverrides,
  onReplayAnimation,
}: ThemeVisualizerProps) {
  const [copiedCss, setCopiedCss] = useState(false);
  const [paletteIdx, setPaletteIdx] = useState(0);
  const base = getTheme(themeId);

  const tokens = {
    pageBg: overrides.pageBg || base.pageBg,
    cardBg: overrides.cardBg || (base.cardBg.startsWith("#") ? base.cardBg : "#FFFFFF"),
    textPrimary: overrides.textPrimary || base.textPrimary,
    accentSwatch: overrides.accentSwatch || base.accentSwatch,
  };

  const contrastRatio = getContrastRatio(tokens.textPrimary, tokens.cardBg);
  const contrastGrade =
    contrastRatio >= 7 ? "AAA" : contrastRatio >= 4.5 ? "AA" : "Low";

  const handleRemix = () => {
    const nextIdx = (paletteIdx + 1) % REMIX_PALETTES.length;
    setPaletteIdx(nextIdx);
    onChangeOverrides({ ...REMIX_PALETTES[nextIdx] });
  };

  const handleReset = () => {
    onChangeOverrides({});
  };

  const handleCopyCss = async () => {
    const css = `:root {
  --linkleaf-bg: ${tokens.pageBg};
  --linkleaf-card: ${tokens.cardBg};
  --linkleaf-text: ${tokens.textPrimary};
  --linkleaf-accent: ${tokens.accentSwatch};
}`;
    try {
      await navigator.clipboard.writeText(css);
      setCopiedCss(true);
      setTimeout(() => setCopiedCss(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#1D1B18]">
            Theme visualizer & token mixer
          </h2>
          <p className="mt-0.5 text-xs text-[#615A50]">
            Inspect, customize, and remix your profile&apos;s live color tokens.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleRemix}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1D3C2E] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#27513E]"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Remix palette
          </button>
          <button
            type="button"
            onClick={onReplayAnimation}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6C7] bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium text-[#1D1B18] hover:bg-[#EFEAE0]"
          >
            <Play className="h-3 w-3" />
            Replay {animation === "slide-rtl" ? "RTL" : "motion"}
          </button>
          <button
            type="button"
            onClick={handleCopyCss}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6C7] bg-white px-3 py-1.5 text-xs font-medium text-[#4B443B] hover:bg-[#EFEAE0]"
          >
            {copiedCss ? (
              <>
                <Check className="h-3 w-3 text-emerald-700" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                CSS
              </>
            )}
          </button>
          {Object.keys(overrides).length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              title="Reset custom colors"
              className="inline-flex items-center justify-center rounded-full border border-[#DFD6C7] p-1.5 text-[#615A50] hover:bg-[#EFEAE0]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Live visual swatch strip */}
      <div className="mt-5 grid gap-4 md:grid-cols-[1.1fr_0.9fr]">
        <div
          className="flex flex-col justify-between rounded-2xl border p-4"
          style={{
            backgroundColor: tokens.pageBg,
            borderColor: base.cardBorder,
          }}
        >
          <div className="flex items-center justify-between">
            <span
              className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium"
              style={{
                backgroundColor: tokens.accentSwatch,
                color: getContrastRatio("#FFFFFF", tokens.accentSwatch) >= 3 ? "#FFFFFF" : "#111214",
              }}
            >
              Contrast {contrastRatio}:1 · {contrastGrade}
            </span>
            <span
              className="font-mono text-[10px]"
              style={{ color: tokens.textPrimary, opacity: 0.7 }}
            >
              {base.name}
            </span>
          </div>

          <div
            className="mt-4 rounded-xl border p-3 shadow-xs"
            style={{
              backgroundColor: tokens.cardBg,
              borderColor: base.cardBorder,
              color: tokens.textPrimary,
            }}
          >
            <div className="flex items-center gap-2.5">
              <div
                className="h-7 w-7 rounded-full"
                style={{ backgroundColor: tokens.accentSwatch }}
              />
              <div>
                <div className="text-xs font-semibold">Live surface check</div>
                <div className="text-[10px] opacity-70">
                  Text readability on card surface
                </div>
              </div>
            </div>
          </div>

          {/* Proportional color distribution bar */}
          <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full border border-black/10">
            <div className="w-[45%]" style={{ backgroundColor: tokens.pageBg }} />
            <div className="w-[30%]" style={{ backgroundColor: tokens.cardBg }} />
            <div className="w-[15%]" style={{ backgroundColor: tokens.accentSwatch }} />
            <div className="w-[10%]" style={{ backgroundColor: tokens.textPrimary }} />
          </div>
        </div>

        {/* Editable token pickers */}
        <div className="grid grid-cols-2 gap-2.5">
          {(
            [
              { key: "pageBg", label: "Canvas", value: tokens.pageBg },
              { key: "cardBg", label: "Card surface", value: tokens.cardBg },
              { key: "accentSwatch", label: "Accent", value: tokens.accentSwatch },
              { key: "textPrimary", label: "Ink text", value: tokens.textPrimary },
            ] as const
          ).map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-[#E5DDD0] bg-[#FAF8F4] p-2.5 transition-colors hover:bg-white"
            >
              <input
                type="color"
                value={item.value}
                onChange={(e) =>
                  onChangeOverrides({ ...overrides, [item.key]: e.target.value })
                }
                className="h-8 w-8 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-[#D8CFC0] bg-transparent p-0"
              />
              <div className="min-w-0">
                <div className="truncate text-[11px] font-medium text-[#1D1B18]">
                  {item.label}
                </div>
                <div className="font-mono text-[10px] uppercase text-[#7A7165]">
                  {item.value}
                </div>
              </div>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
