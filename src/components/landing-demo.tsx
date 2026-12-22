"use client";

import React, { useState } from "react";
import type { ButtonStyle, LinkItem, Profile, SocialLink, ThemeId } from "@/lib/types";
import { BUTTON_STYLES, THEME_LIST } from "@/lib/themes";
import { ProfileView } from "./profile-view";

const DEMO_LINKS: LinkItem[] = [
  {
    id: "demo-1",
    user_id: "demo",
    title: "Read my weekly field notes",
    url: "https://example.com/newsletter",
    description: "Design systems, craft & independent making",
    icon: "mail",
    is_active: true,
    position: 0,
    click_count: 142,
    created_at: "",
    updated_at: "",
  },
  {
    id: "demo-2",
    user_id: "demo",
    title: "Selected work & case studies",
    url: "https://example.com/work",
    description: "2024 – 2026 product & brand archive",
    icon: "briefcase",
    is_active: true,
    position: 1,
    click_count: 98,
    created_at: "",
    updated_at: "",
  },
  {
    id: "demo-3",
    user_id: "demo",
    title: "Book a 30-min coffee chat",
    url: "https://example.com/calendar",
    description: "Open slots for Q1 advisory",
    icon: "calendar",
    is_active: true,
    position: 2,
    click_count: 64,
    created_at: "",
    updated_at: "",
  },
  {
    id: "demo-4",
    user_id: "demo",
    title: "Studio playlist on Spotify",
    url: "https://open.spotify.com",
    description: "Quiet focus for late mornings",
    icon: "music",
    is_active: true,
    position: 3,
    click_count: 51,
    created_at: "",
    updated_at: "",
  },
];

const DEMO_SOCIALS: SocialLink[] = [
  { id: "s1", user_id: "demo", platform: "x", url: "https://x.com", position: 0, created_at: "" },
  { id: "s2", user_id: "demo", platform: "instagram", url: "https://instagram.com", position: 1, created_at: "" },
  { id: "s3", user_id: "demo", platform: "github", url: "https://github.com", position: 2, created_at: "" },
  { id: "s4", user_id: "demo", platform: "linkedin", url: "https://linkedin.com", position: 3, created_at: "" },
];

export function LandingDemo() {
  const [theme, setTheme] = useState<ThemeId>("minimal-sand");
  const [buttonStyle, setButtonStyle] = useState<ButtonStyle>("rounded");
  const [rtl, setRtl] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const [frame, setFrame] = useState<"phone" | "card">("phone");

  const profile: Profile = {
    id: "demo",
    username: "amara",
    display_name: "Amara Ochieng",
    bio: "Independent product designer & writer sharing calm tools for creative teams.",
    avatar_url: null,
    location: "Nairobi, KE",
    theme,
    button_style: buttonStyle,
    verified: true,
    created_at: "",
    updated_at: "",
  };

  return (
    <div className="flex flex-col items-center">
      {/* Preview frame */}
      {frame === "phone" ? (
        <div className="relative w-full max-w-[330px] rounded-[42px] border-[8px] border-[#1D1B18] bg-[#1D1B18] p-1 shadow-[0_32px_70px_-24px_rgba(29,27,24,0.38)]">
          <div className="pointer-events-none absolute top-3 left-1/2 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-[#1D1B18]" />
          <div className="preview-scroll h-[560px] w-full overflow-y-auto rounded-[32px]">
            <ProfileView
              profile={profile}
              links={DEMO_LINKS}
              socials={DEMO_SOCIALS}
              preview
              animationKey={animKey}
              settings={{
                direction: rtl ? "rtl" : "ltr",
                animation: "slide-rtl",
                showLinkPreviewBadge: true,
              }}
            />
          </div>
        </div>
      ) : (
        <div className="preview-scroll h-[560px] w-full max-w-[360px] overflow-y-auto rounded-3xl border border-[#E5DDD0] shadow-[0_24px_55px_-24px_rgba(29,27,24,0.3)]">
          <ProfileView
            profile={profile}
            links={DEMO_LINKS}
            socials={DEMO_SOCIALS}
            preview
            animationKey={animKey}
            settings={{
              direction: rtl ? "rtl" : "ltr",
              animation: "slide-rtl",
              showLinkPreviewBadge: true,
            }}
          />
        </div>
      )}

      {/* Live theme & button switcher */}
      <div className="mt-5 w-full max-w-[340px] rounded-2xl border border-[#E5DDD0] bg-white/90 p-3.5 shadow-sm backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#6B6358]">
            Try a theme
          </span>
          <div className="flex items-center gap-1.5">
            {THEME_LIST.map((t) => (
              <button
                key={t.id}
                type="button"
                title={t.name}
                aria-label={`Preview ${t.name} theme`}
                onClick={() => setTheme(t.id)}
                className={`h-6 w-6 rounded-full border-2 transition-transform hover:scale-110 ${
                  theme === t.id
                    ? "scale-110 border-[#1D3C2E] ring-2 ring-[#A7E08E]/60"
                    : "border-[#D6CEC0]"
                }`}
                style={{
                  background: `linear-gradient(135deg, ${t.swatch} 50%, ${t.accentSwatch} 50%)`,
                }}
              />
            ))}
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#EFEAE0] pt-3">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#6B6358]">
            Button shape
          </span>
          <div className="flex items-center gap-1">
            {BUTTON_STYLES.map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => setButtonStyle(style.id)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  buttonStyle === style.id
                    ? "bg-[#1D3C2E] text-white"
                    : "bg-[#F4EFE6] text-[#5B544B] hover:bg-[#E8E1D4]"
                }`}
              >
                {style.label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#EFEAE0] pt-3">
          <div className="flex items-center gap-1">
            {(["phone", "card"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFrame(mode)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium capitalize transition-colors ${
                  frame === mode
                    ? "bg-[#1D3C2E] text-white"
                    : "bg-[#F4EFE6] text-[#5B544B] hover:bg-[#E8E1D4]"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setRtl((v) => !v);
              setAnimKey((k) => k + 1);
            }}
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
              rtl
                ? "bg-[#1D3C2E] text-white"
                : "bg-[#F4EFE6] text-[#5B544B] hover:bg-[#E8E1D4]"
            }`}
          >
            {rtl ? "RTL motion" : "LTR motion"}
          </button>
        </div>
      </div>
    </div>
  );
}
