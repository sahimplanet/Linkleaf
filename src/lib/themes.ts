import type { ButtonStyle, SocialPlatform, ThemeId } from "./types";

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  tagline: string;
  pageBg: string;
  pageBgStyle: string;
  swatch: string;
  accentSwatch: string;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  cardBorder: string;
  cardText: string;
  cardSubtext: string;
  cardHoverBg: string;
  iconBg: string;
  iconText: string;
  pillBg: string;
  pillText: string;
  shadowColor: string;
  socialBg: string;
  socialText: string;
  badgeBg: string;
  badgeText: string;
  isDark?: boolean;
}

export const THEMES: Record<ThemeId, ThemeDefinition> = {
  "minimal-sand": {
    id: "minimal-sand",
    name: "Warm Sand",
    tagline: "Alabaster & forest ink",
    pageBg: "#F7F4EE",
    pageBgStyle:
      "radial-gradient(circle at 20% 0%, #EFEAE0 0%, #F7F4EE 55%, #F2EDE4 100%)",
    swatch: "#F7F4EE",
    accentSwatch: "#2F5D46",
    textPrimary: "#1D1B18",
    textSecondary: "#615A50",
    cardBg: "#FFFFFF",
    cardBorder: "#E5DDD0",
    cardText: "#1D1B18",
    cardSubtext: "#6B6358",
    cardHoverBg: "#FBF9F5",
    iconBg: "#F0ECE2",
    iconText: "#2F5D46",
    pillBg: "#EAE4D8",
    pillText: "#4B443B",
    shadowColor: "#1D1B18",
    socialBg: "#FFFFFF",
    socialText: "#2F5D46",
    badgeBg: "rgba(255,255,255,0.85)",
    badgeText: "#3C362E",
  },
  "obsidian-night": {
    id: "obsidian-night",
    name: "Obsidian",
    tagline: "Matte carbon & sage",
    pageBg: "#111214",
    pageBgStyle:
      "radial-gradient(circle at 50% -10%, #242A26 0%, #111214 55%, #0D0E10 100%)",
    swatch: "#15171A",
    accentSwatch: "#9FE870",
    textPrimary: "#F5F3EF",
    textSecondary: "#A3A8AE",
    cardBg: "#1B1E22",
    cardBorder: "#2D3238",
    cardText: "#F5F3EF",
    cardSubtext: "#9EA4AC",
    cardHoverBg: "#23272C",
    iconBg: "#272C31",
    iconText: "#9FE870",
    pillBg: "#22262B",
    pillText: "#CBD0D6",
    shadowColor: "#9FE870",
    socialBg: "#1B1E22",
    socialText: "#F5F3EF",
    badgeBg: "rgba(27,30,34,0.9)",
    badgeText: "#D8DCE0",
    isDark: true,
  },
  "matcha-meadow": {
    id: "matcha-meadow",
    name: "Matcha",
    tagline: "Soft botanical sage",
    pageBg: "#EBF2EC",
    pageBgStyle:
      "radial-gradient(circle at 80% 0%, #DCE8DE 0%, #EBF2EC 50%, #F4F7F2 100%)",
    swatch: "#E3EDE4",
    accentSwatch: "#24573D",
    textPrimary: "#183024",
    textSecondary: "#4A6656",
    cardBg: "#FAFDF9",
    cardBorder: "#C5D7C8",
    cardText: "#183024",
    cardSubtext: "#506B5C",
    cardHoverBg: "#FFFFFF",
    iconBg: "#E2EFE4",
    iconText: "#24573D",
    pillBg: "#D8E7DA",
    pillText: "#24573D",
    shadowColor: "#183024",
    socialBg: "#FAFDF9",
    socialText: "#24573D",
    badgeBg: "rgba(250,253,249,0.88)",
    badgeText: "#1F3F2E",
  },
  "sunset-clay": {
    id: "sunset-clay",
    name: "Sunset Clay",
    tagline: "Terracotta & linen",
    pageBg: "#F7EAE2",
    pageBgStyle:
      "radial-gradient(circle at 15% 10%, #F2D7C6 0%, #F7EAE2 52%, #FBF3EE 100%)",
    swatch: "#F2DDD0",
    accentSwatch: "#B84C2C",
    textPrimary: "#2B1A14",
    textSecondary: "#6E4D40",
    cardBg: "#FFFBF7",
    cardBorder: "#E8CFC0",
    cardText: "#2B1A14",
    cardSubtext: "#755245",
    cardHoverBg: "#FFFFFF",
    iconBg: "#F5E2D6",
    iconText: "#B84C2C",
    pillBg: "#EED7C9",
    pillText: "#7C351E",
    shadowColor: "#2B1A14",
    socialBg: "#FFFBF7",
    socialText: "#B84C2C",
    badgeBg: "rgba(255,251,247,0.9)",
    badgeText: "#4A2A1E",
  },
  "ocean-glass": {
    id: "ocean-glass",
    name: "Coastal",
    tagline: "Airy slate & cerulean",
    pageBg: "#EBF2F7",
    pageBgStyle:
      "radial-gradient(circle at 50% 0%, #D5E7F5 0%, #EBF2F7 54%, #F4F8FB 100%)",
    swatch: "#DCEAF4",
    accentSwatch: "#186293",
    textPrimary: "#122638",
    textSecondary: "#4B647A",
    cardBg: "rgba(255,255,255,0.94)",
    cardBorder: "#C6DAE9",
    cardText: "#122638",
    cardSubtext: "#516B82",
    cardHoverBg: "#FFFFFF",
    iconBg: "#E2EFF8",
    iconText: "#186293",
    pillBg: "#D7E8F4",
    pillText: "#186293",
    shadowColor: "#122638",
    socialBg: "#FFFFFF",
    socialText: "#186293",
    badgeBg: "rgba(255,255,255,0.88)",
    badgeText: "#193A54",
  },
  "lavender-mist": {
    id: "lavender-mist",
    name: "Iris Mist",
    tagline: "Quiet lilac & plum",
    pageBg: "#F1EEF7",
    pageBgStyle:
      "radial-gradient(circle at 80% 5%, #E3DCF2 0%, #F1EEF7 52%, #F8F6FB 100%)",
    swatch: "#E7E1F4",
    accentSwatch: "#5A3EA1",
    textPrimary: "#241B35",
    textSecondary: "#61547A",
    cardBg: "#FFFFFF",
    cardBorder: "#D9D0EA",
    cardText: "#241B35",
    cardSubtext: "#665A7D",
    cardHoverBg: "#FCFBFE",
    iconBg: "#ECE6F6",
    iconText: "#5A3EA1",
    pillBg: "#E4DCF2",
    pillText: "#4B3388",
    shadowColor: "#241B35",
    socialBg: "#FFFFFF",
    socialText: "#5A3EA1",
    badgeBg: "rgba(255,255,255,0.88)",
    badgeText: "#362752",
  },
};

export const THEME_LIST: ThemeDefinition[] = Object.values(THEMES);

export function getTheme(id?: string | null): ThemeDefinition {
  if (id && id in THEMES) {
    return THEMES[id as ThemeId];
  }
  return THEMES["minimal-sand"];
}

export const BUTTON_STYLES: Array<{
  id: ButtonStyle;
  label: string;
  previewRadius: string;
}> = [
  { id: "rounded", label: "Rounded", previewRadius: "14px" },
  { id: "pill", label: "Pill", previewRadius: "9999px" },
  { id: "sharp", label: "Sharp", previewRadius: "4px" },
  { id: "shadow", label: "Offset", previewRadius: "12px" },
];

export function getButtonRadius(style: ButtonStyle): string {
  switch (style) {
    case "pill":
      return "9999px";
    case "sharp":
      return "4px";
    case "shadow":
      return "12px";
    case "rounded":
    default:
      return "16px";
  }
}

export const SOCIAL_PLATFORMS: Array<{
  id: SocialPlatform;
  label: string;
  placeholder: string;
}> = [
  { id: "x", label: "X / Twitter", placeholder: "https://x.com/yourhandle" },
  {
    id: "instagram",
    label: "Instagram",
    placeholder: "https://instagram.com/yourhandle",
  },
  { id: "github", label: "GitHub", placeholder: "https://github.com/yourhandle" },
  {
    id: "linkedin",
    label: "LinkedIn",
    placeholder: "https://linkedin.com/in/yourhandle",
  },
  {
    id: "youtube",
    label: "YouTube",
    placeholder: "https://youtube.com/@yourhandle",
  },
  {
    id: "tiktok",
    label: "TikTok",
    placeholder: "https://tiktok.com/@yourhandle",
  },
  {
    id: "spotify",
    label: "Spotify",
    placeholder: "https://open.spotify.com/artist/...",
  },
  {
    id: "threads",
    label: "Threads",
    placeholder: "https://threads.net/@yourhandle",
  },
  { id: "website", label: "Website", placeholder: "https://yourdomain.com" },
  { id: "email", label: "Email", placeholder: "mailto:hello@yourdomain.com" },
];

export const LINK_ICON_OPTIONS = [
  { id: "link", label: "Link" },
  { id: "globe", label: "Website" },
  { id: "sparkles", label: "Featured" },
  { id: "briefcase", label: "Work" },
  { id: "book", label: "Read" },
  { id: "video", label: "Video" },
  { id: "music", label: "Audio" },
  { id: "shopping-bag", label: "Shop" },
  { id: "mail", label: "Newsletter" },
  { id: "calendar", label: "Book" },
  { id: "code", label: "Code" },
  { id: "camera", label: "Photos" },
] as const;
