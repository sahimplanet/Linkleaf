export type ThemeId =
  | "minimal-sand"
  | "obsidian-night"
  | "matcha-meadow"
  | "sunset-clay"
  | "ocean-glass"
  | "lavender-mist";

export type ButtonStyle = "rounded" | "pill" | "sharp" | "shadow";

export type SocialPlatform =
  | "x"
  | "instagram"
  | "github"
  | "linkedin"
  | "youtube"
  | "tiktok"
  | "spotify"
  | "website"
  | "email"
  | "threads";

export interface Profile {
  id: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_url: string | null;
  location: string;
  theme: ThemeId;
  button_style: ButtonStyle;
  verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface LinkItem {
  id: string;
  user_id: string;
  title: string;
  url: string;
  description: string;
  icon: string;
  is_active: boolean;
  position: number;
  click_count: number;
  created_at: string;
  updated_at: string;
}

export interface SocialLink {
  id: string;
  user_id: string;
  platform: SocialPlatform;
  url: string;
  position: number;
  created_at: string;
}

export interface LinkClickPoint {
  date: string;
  label: string;
  clicks: number;
}

export interface PublicProfileBundle {
  profile: Profile;
  links: LinkItem[];
  socials: SocialLink[];
}
