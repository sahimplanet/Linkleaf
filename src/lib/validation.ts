import { z } from "zod";

export const RESERVED_USERNAMES = new Set([
  "admin",
  "api",
  "app",
  "auth",
  "blog",
  "dashboard",
  "demo",
  "docs",
  "edit",
  "explore",
  "favicon.ico",
  "go",
  "help",
  "home",
  "legal",
  "link",
  "links",
  "login",
  "logout",
  "new",
  "onboarding",
  "pricing",
  "privacy",
  "profile",
  "robots.txt",
  "settings",
  "signup",
  "sitemap.xml",
  "static",
  "support",
  "terms",
  "u",
  "user",
  "users",
  "www",
]);

export function normalizeUsername(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^@+/, "")
    .replace(/[^a-z0-9_-]/g, "");
}

export function validateUsernameFormat(raw: string): string | null {
  const username = normalizeUsername(raw);
  if (username.length < 3) return "Username must be at least 3 characters.";
  if (username.length > 30) return "Username must be 30 characters or fewer.";
  if (!/^[a-z0-9](?:[a-z0-9_-]{1,28}[a-z0-9])$/.test(username)) {
    return "Start and end with a letter or number; use only a-z, 0-9, _ or -.";
  }
  if (RESERVED_USERNAMES.has(username)) {
    return "That handle is reserved. Please pick another.";
  }
  return null;
}

export function normalizeUrl(raw: string, allowEmail = true): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (allowEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return `mailto:${trimmed}`;
  }
  if (/^(https?:\/\/|mailto:)/i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function isValidSafeUrl(raw: string): boolean {
  const normalized = normalizeUrl(raw);
  if (!normalized) return false;
  if (normalized.startsWith("mailto:")) {
    return /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(normalized);
  }
  try {
    const parsed = new URL(normalized);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export const linkSchema = z.object({
  title: z.string().trim().min(1, "Add a link title").max(80, "Max 80 characters"),
  url: z
    .string()
    .trim()
    .min(1, "Add a destination URL")
    .transform((v) => normalizeUrl(v))
    .refine(isValidSafeUrl, "Enter a valid http(s) URL or email address"),
  description: z.string().trim().max(120, "Max 120 characters").default(""),
  icon: z.string().trim().max(32).default("link"),
});

export const profileSchema = z.object({
  username: z
    .string()
    .transform(normalizeUsername)
    .refine((v) => validateUsernameFormat(v) === null, {
      message: "Invalid or reserved username",
    }),
  display_name: z.string().trim().max(60, "Max 60 characters"),
  bio: z.string().trim().max(240, "Max 240 characters"),
  location: z.string().trim().max(60, "Max 60 characters"),
  theme: z.enum([
    "minimal-sand",
    "obsidian-night",
    "matcha-meadow",
    "sunset-clay",
    "ocean-glass",
    "lavender-mist",
  ]),
  button_style: z.enum(["rounded", "pill", "sharp", "shadow"]),
});

export function getInitials(name: string, fallback = "L"): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return fallback.slice(0, 1).toUpperCase();
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
