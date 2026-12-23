import type {
  ConnectorConfig,
  ExtendedProfileData,
  LinkItem,
  Profile,
  SocialLink,
} from "./types";

export const DEFAULT_CONNECTORS: ConnectorConfig[] = [
  {
    id: "webhook",
    name: "Outgoing Webhook",
    category: "Automation",
    description: "Receive real-time JSON events on link clicks and shop orders.",
    placeholder: "https://hooks.example.com/linkleaf",
    enabled: false,
    value: "",
    lastSyncedAt: null,
  },
  {
    id: "newsletter",
    name: "Newsletter / Substack",
    category: "Audience",
    description: "Link your publication feed or signup page to your studio.",
    placeholder: "https://yourname.substack.com",
    enabled: false,
    value: "",
    lastSyncedAt: null,
  },
  {
    id: "calendly",
    name: "Booking Calendar",
    category: "Scheduling",
    description: "Connect Calendly, Cal.com, or SavvyCal for quick bookings.",
    placeholder: "https://cal.com/yourhandle",
    enabled: false,
    value: "",
    lastSyncedAt: null,
  },
  {
    id: "stripe",
    name: "Stripe Payment Link",
    category: "Commerce",
    description: "Default checkout link used when selling digital goods or tips.",
    placeholder: "https://buy.stripe.com/...",
    enabled: false,
    value: "",
    lastSyncedAt: null,
  },
  {
    id: "ga4",
    name: "Google Analytics 4",
    category: "Analytics",
    description: "Measurement ID for external campaign attribution.",
    placeholder: "G-XXXXXXXXXX",
    enabled: false,
    value: "",
    lastSyncedAt: null,
  },
  {
    id: "youtube_rss",
    name: "YouTube Channel",
    category: "Media",
    description: "Attach your channel URL or RSS feed for latest video cards.",
    placeholder: "https://youtube.com/@yourchannel",
    enabled: false,
    value: "",
    lastSyncedAt: null,
  },
  {
    id: "spotify_embed",
    name: "Spotify Artist / Playlist",
    category: "Media",
    description: "Surface a playlist or podcast link alongside your profile.",
    placeholder: "https://open.spotify.com/playlist/...",
    enabled: false,
    value: "",
    lastSyncedAt: null,
  },
  {
    id: "discord",
    name: "Discord Alerts",
    category: "Notifications",
    description: "Send instant order notifications to your creator server.",
    placeholder: "https://discord.com/api/webhooks/...",
    enabled: false,
    value: "",
    lastSyncedAt: null,
  },
];

export function createDefaultExtendedData(
  profile?: Partial<Profile>
): ExtendedProfileData {
  return {
    background: {
      imageUrl: null,
      blendMode: "soft-light",
      overlayOpacity: 0.55,
      blur: 0,
      cardOpacity: 0.9,
    },
    themeOverrides: {},
    settings: {
      direction: "ltr",
      animation: "slide-rtl",
      showLinkPreviewBadge: true,
      hideFooterBadge: false,
      sensitiveWarning: false,
      allowIndexing: true,
      seoTitle: profile?.display_name ? `${profile.display_name} — Linkleaf` : "",
      seoDescription: profile?.bio ?? "",
      trackAnalytics: true,
    },
    shopItems: [],
    orders: [],
    discounts: [],
    messages: [],
    broadcasts: [],
    audience: [],
    scheduledPosts: [],
    autoReplies: [],
    ceoTag: {
      enabled: Boolean(profile?.ceo_tag_enabled),
      title: profile?.ceo_title || "CEO",
      relation: profile?.ceo_relation || "of",
      company: profile?.ceo_company || "",
      verificationRequested: Boolean(profile?.verification_requested),
      verificationNote: profile?.verification_note || "",
    },
    verificationApplication: null,
    suggestions: [],
    connectors: DEFAULT_CONNECTORS.map((c) => ({ ...c })),
    vizPrefs: {
      chartType: "bar",
      palette: "forest",
      roundedBars: true,
      showGrid: true,
      showValues: true,
      metric: "clicks",
    },
  };
}

function getExtendedKey(username: string): string {
  return `linkleaf:ext:${username.toLowerCase()}`;
}

export function loadExtendedData(
  username: string,
  profile?: Partial<Profile>
): ExtendedProfileData {
  const defaults = createDefaultExtendedData(profile);
  if (typeof window === "undefined") return defaults;
  try {
    const raw = window.localStorage.getItem(getExtendedKey(username));
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<ExtendedProfileData>;

    const mergedConnectors = DEFAULT_CONNECTORS.map((base) => {
      const saved = parsed.connectors?.find((c) => c.id === base.id);
      return saved ? { ...base, ...saved } : { ...base };
    });

    return {
      background: { ...defaults.background, ...(parsed.background ?? {}) },
      themeOverrides: { ...(parsed.themeOverrides ?? {}) },
      settings: { ...defaults.settings, ...(parsed.settings ?? {}) },
      shopItems: Array.isArray(parsed.shopItems) ? parsed.shopItems : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      discounts: Array.isArray(parsed.discounts) ? parsed.discounts : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      broadcasts: Array.isArray(parsed.broadcasts) ? parsed.broadcasts : [],
      audience: Array.isArray(parsed.audience) ? parsed.audience : [],
      scheduledPosts: Array.isArray(parsed.scheduledPosts) ? parsed.scheduledPosts : [],
      autoReplies: Array.isArray(parsed.autoReplies) ? parsed.autoReplies : [],
      ceoTag: { ...defaults.ceoTag, ...(parsed.ceoTag ?? {}) },
      verificationApplication:
        parsed.verificationApplication &&
        typeof parsed.verificationApplication === "object"
          ? parsed.verificationApplication
          : null,
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
      connectors: mergedConnectors,
      vizPrefs: { ...defaults.vizPrefs, ...(parsed.vizPrefs ?? {}) },
    };
  } catch {
    return defaults;
  }
}

export function saveExtendedData(
  username: string,
  data: ExtendedProfileData
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(getExtendedKey(username), JSON.stringify(data));
  } catch {
    // Ignore quota errors (e.g., very large background images)
  }
}

const LOCAL_WORKSPACE_KEY = "linkleaf:local-workspace:v1";

export interface LocalWorkspaceState {
  profile: Profile;
  links: LinkItem[];
  socials: SocialLink[];
}

export function createDefaultLocalWorkspace(): LocalWorkspaceState {
  const now = new Date().toISOString();
  return {
    profile: {
      id: "local-creator",
      username: "creator",
      display_name: "Your Name",
      bio: "Design, products, and interactive data stories — remix & share.",
      avatar_url: null,
      location: "",
      theme: "minimal-sand",
      button_style: "rounded",
      verified: false,
      created_at: now,
      updated_at: now,
    },
    links: [],
    socials: [],
  };
}

export function loadLocalWorkspace(): LocalWorkspaceState {
  const defaults = createDefaultLocalWorkspace();
  if (typeof window === "undefined") return defaults;
  try {
    const raw = window.localStorage.getItem(LOCAL_WORKSPACE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<LocalWorkspaceState>;
    return {
      profile: { ...defaults.profile, ...(parsed.profile ?? {}) },
      links: Array.isArray(parsed.links) ? parsed.links : [],
      socials: Array.isArray(parsed.socials) ? parsed.socials : [],
    };
  } catch {
    return defaults;
  }
}

export function saveLocalWorkspace(state: LocalWorkspaceState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_WORKSPACE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function generateId(prefix = "id"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

export function formatMoney(amount: number, currency = "USD"): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
}
