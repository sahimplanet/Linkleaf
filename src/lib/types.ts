export type ThemeId =
  | "minimal-sand"
  | "obsidian-night"
  | "matcha-meadow"
  | "sunset-clay"
  | "ocean-glass"
  | "lavender-mist";

export type ButtonStyle = "rounded" | "pill" | "sharp" | "shadow";

export type TextDirection = "ltr" | "rtl";

export type DisplayAnimation = "none" | "slide-rtl" | "fade-up" | "pop-in";

export type PreviewLayout = "phone" | "card" | "browser" | "compact";

export type BackgroundBlendMode =
  | "normal"
  | "multiply"
  | "overlay"
  | "soft-light"
  | "screen";

export type ChartType = "bar" | "area" | "donut";

export type ChartPaletteId = "forest" | "sunset" | "coastal" | "obsidian" | "iris";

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

export type CeoRelation = "of" | "in" | "at";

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
  ceo_tag_enabled?: boolean;
  ceo_title?: string;
  ceo_relation?: CeoRelation;
  ceo_company?: string;
  verification_requested?: boolean;
  verification_note?: string;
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
  revenue?: number;
  orders?: number;
}

export interface ThemeOverrides {
  accentSwatch?: string;
  cardBg?: string;
  pageBg?: string;
  textPrimary?: string;
}

export interface BackgroundSettings {
  imageUrl: string | null;
  blendMode: BackgroundBlendMode;
  overlayOpacity: number; // 0 to 0.95
  blur: number; // 0 to 24 px
  cardOpacity: number; // 0.35 to 1
}

export interface ShopItem {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: "USD" | "EUR" | "GBP" | "KES" | "NGN";
  category: string;
  imageUrl: string | null;
  checkoutUrl: string;
  stock: number | null; // null = unlimited / digital
  isActive: boolean;
  salesCount: number;
  clickCount: number;
  createdAt: string;
}

export interface ShopOrder {
  id: string;
  itemId: string;
  itemTitle: string;
  buyerName: string;
  buyerEmail: string;
  amount: number;
  currency: string;
  note: string;
  createdAt: string;
}

export interface CreatorSuggestion {
  id: string;
  name: string;
  category: string;
  note: string;
  url: string;
  icon: string;
  tag: string;
  isActive: boolean;
  clicks: number;
  createdAt: string;
}

export type ConnectorId =
  | "webhook"
  | "newsletter"
  | "calendly"
  | "stripe"
  | "ga4"
  | "youtube_rss"
  | "spotify_embed"
  | "discord";

export interface ConnectorConfig {
  id: ConnectorId;
  name: string;
  category: string;
  description: string;
  placeholder: string;
  enabled: boolean;
  value: string;
  lastSyncedAt: string | null;
}

export interface ProfileSettings {
  direction: TextDirection;
  animation: DisplayAnimation;
  showLinkPreviewBadge: boolean;
  hideFooterBadge: boolean;
  sensitiveWarning: boolean;
  allowIndexing: boolean;
  seoTitle: string;
  seoDescription: string;
  trackAnalytics: boolean;
}

export interface VisualizationPrefs {
  chartType: ChartType;
  palette: ChartPaletteId;
  roundedBars: boolean;
  showGrid: boolean;
  showValues: boolean;
  metric: "clicks" | "revenue";
}

export interface DiscountCode {
  id: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  maxUses: number | null;
  usedCount: number;
  isActive: boolean;
  createdAt: string;
}

export interface CreatorMessage {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  body: string;
  isRead: boolean;
  isSpotlight: boolean;
  createdAt: string;
}

export interface BroadcastItem {
  id: string;
  title: string;
  body: string;
  ctaLabel: string;
  ctaUrl: string;
  status: "draft" | "published";
  createdAt: string;
}

export interface AudienceContact {
  id: string;
  name: string;
  email: string;
  source: string;
  tag: string;
  createdAt: string;
}

export interface ScheduledPost {
  id: string;
  platform: "instagram" | "tiktok" | "youtube" | "x" | "linkedin";
  caption: string;
  scheduledDate: string;
  status: "draft" | "scheduled" | "posted";
  createdAt: string;
}

export interface AutoReplyRule {
  id: string;
  platform: "instagram" | "tiktok" | "x";
  keyword: string;
  replyText: string;
  enabled: boolean;
  createdAt: string;
}

export interface VerificationApplication {
  fullName: string;
  dateOfBirth: string; // YYYY-MM-DD (must be 14–18)
  tiktokUrl: string; // Required
  tiktokFollowers: string;
  instagramUrl: string;
  instagramFollowers: string;
  facebookUrl: string;
  facebookFollowers: string;
  youtubeUrl: string;
  youtubeSubscribers: string;
  reason: string;
  status: "draft" | "pending" | "approved" | "rejected";
  submittedAt: string | null;
}

export interface CeoTagMeta {
  enabled: boolean;
  title: string;
  relation: CeoRelation;
  company: string;
  verificationRequested: boolean;
  verificationNote: string;
}

export interface ExtendedProfileData {
  background: BackgroundSettings;
  themeOverrides: ThemeOverrides;
  settings: ProfileSettings;
  shopItems: ShopItem[];
  orders: ShopOrder[];
  discounts: DiscountCode[];
  messages: CreatorMessage[];
  broadcasts: BroadcastItem[];
  audience: AudienceContact[];
  scheduledPosts: ScheduledPost[];
  autoReplies: AutoReplyRule[];
  ceoTag: CeoTagMeta;
  verificationApplication: VerificationApplication | null;
  suggestions: CreatorSuggestion[];
  connectors: ConnectorConfig[];
  vizPrefs: VisualizationPrefs;
}

export interface LinkPreviewMeta {
  url: string;
  domain: string;
  title: string;
  description: string;
  image: string | null;
  favicon: string | null;
  fetched: boolean;
}

export interface PublicProfileBundle {
  profile: Profile;
  links: LinkItem[];
  socials: SocialLink[];
}
