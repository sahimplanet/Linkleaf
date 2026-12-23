"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  BadgeCheck,
  BarChart3,
  Camera,
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Link2,
  Loader2,
  LogOut,
  MessageSquare,
  MousePointerClick,
  Palette,
  Pencil,
  Play,
  Plug,
  Plus,
  QrCode,
  Save,
  Settings,
  Shield,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Trash2,
  User,
  Wrench,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type {
  ButtonStyle,
  CeoTagMeta,
  CreatorMessage,
  DisplayAnimation,
  ExtendedProfileData,
  LinkClickPoint,
  LinkItem,
  PreviewLayout,
  Profile,
  ShopOrder,
  SocialLink,
  SocialPlatform,
  ThemeId,
  VerificationApplication,
} from "@/lib/types";
import {
  ANIMATION_OPTIONS,
  BUTTON_STYLES,
  LINK_ICON_OPTIONS,
  SOCIAL_PLATFORMS,
  THEME_LIST,
} from "@/lib/themes";
import {
  createDefaultExtendedData,
  createDefaultLocalWorkspace,
  formatMoney,
  generateId,
  loadExtendedData,
  loadLocalWorkspace,
  readFileAsDataUrl,
  saveExtendedData,
  saveLocalWorkspace,
} from "@/lib/extended-store";
import {
  getInitials,
  isValidSafeUrl,
  normalizeUrl,
  normalizeUsername,
  validateUsernameFormat,
} from "@/lib/validation";
import { LinkIcon, LinkleafLogo, SocialIcon } from "./icons";
import { ProfileView } from "./profile-view";
import { ShareModal } from "./share-modal";
import { LinkPreviewModal } from "./link-preview-card";
import { ThemeVisualizer } from "./theme-visualizer";
import { AnalyticsCharts } from "./analytics-charts";
import {
  AccountTab,
  BackgroundBlendControl,
  ConnectorsTab,
  SettingsTab,
  ShopTab,
  SuggestionsTab,
} from "./studio-tabs";
import { CeoTagCard, MessagesTab, ToolsTab } from "./creator-hub-tabs";
import { AutoFaviconBadge, detectPlatformFromUrl } from "./auto-favicon";
import { VerificationApplicationModal } from "./verification-application-modal";
import { ACCOUNT_DOCS_URL } from "@/lib/external-links";

type TabId =
  | "links"
  | "profile"
  | "appearance"
  | "shop"
  | "messages"
  | "tools"
  | "suggestions"
  | "connectors"
  | "analytics"
  | "settings"
  | "account";

interface DashboardEditorProps {
  initialProfile: Profile;
  initialLinks: LinkItem[];
  initialSocials: SocialLink[];
  clickSeries: LinkClickPoint[];
  siteUrl: string;
  userEmail: string;
  supabaseConfigured?: boolean;
}

export function DashboardEditor({
  initialProfile,
  initialLinks,
  initialSocials,
  clickSeries,
  siteUrl,
  userEmail,
  supabaseConfigured = true,
}: DashboardEditorProps) {
  const router = useRouter();
  const supabase = useMemo(
    () => (supabaseConfigured ? createClient() : null),
    [supabaseConfigured]
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [tab, setTab] = useState<TabId>("links");
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [previewLayout, setPreviewLayout] = useState<PreviewLayout>("phone");
  const [animationKey, setAnimationKey] = useState(0);

  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [links, setLinks] = useState<LinkItem[]>(initialLinks);
  const [socials, setSocials] = useState<SocialLink[]>(initialSocials);
  const [extData, setExtData] = useState<ExtendedProfileData>(() =>
    createDefaultExtendedData(initialProfile)
  );
  const [extHydrated, setExtHydrated] = useState(false);

  const [toast, setToast] = useState<{
    message: string;
    tone: "ok" | "error";
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [previewLinkModal, setPreviewLinkModal] = useState<{
    url: string;
    title: string;
    description?: string;
    icon?: string;
  } | null>(null);

  // Add link form
  const [showAddLink, setShowAddLink] = useState(initialLinks.length === 0);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newIcon, setNewIcon] = useState("link");
  const [savingLink, setSavingLink] = useState(false);

  // Inline edit link state
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editUrl, setEditUrl] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editIcon, setEditIcon] = useState("link");

  // Profile form state
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingSocial, setSavingSocial] = useState<SocialPlatform | null>(null);
  const [socialDrafts, setSocialDrafts] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const s of initialSocials) {
      map[s.platform] = s.url;
    }
    return map;
  });

  // Hydrate extended settings & local workspace (if Supabase not configured)
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      let activeUsername = initialProfile.username;
      if (!supabaseConfigured) {
        const local = loadLocalWorkspace();
        setProfile(local.profile);
        setLinks(local.links);
        setSocials(local.socials);
        setShowAddLink(local.links.length === 0);
        const draftMap: Record<string, string> = {};
        for (const s of local.socials) draftMap[s.platform] = s.url;
        setSocialDrafts(draftMap);
        activeUsername = local.profile.username;
      }
      setExtData(loadExtendedData(activeUsername, initialProfile));
      setExtHydrated(true);
    });
    return () => {
      active = false;
    };
  }, [supabaseConfigured, initialProfile]);

  useEffect(() => {
    if (!extHydrated) return;
    saveExtendedData(profile.username, extData);
  }, [extData, extHydrated, profile.username]);

  useEffect(() => {
    if (!extHydrated || supabaseConfigured) return;
    saveLocalWorkspace({ profile, links, socials });
  }, [profile, links, socials, extHydrated, supabaseConfigured]);

  const publicUrl = `${siteUrl}/${profile.username}`;

  const notify = (message: string, tone: "ok" | "error" = "ok") => {
    setToast({ message, tone });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  };

  const replayAnimation = () => setAnimationKey((k) => k + 1);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      notify("Profile link copied");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      notify("Could not copy link", "error");
    }
  };

  // --- LINKS CRUD ---
  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    const normalized = normalizeUrl(newUrl);
    if (!title) {
      notify("Add a link title first.", "error");
      return;
    }
    if (!isValidSafeUrl(normalized)) {
      notify("Enter a valid URL (https://...) or email address.", "error");
      return;
    }

    setSavingLink(true);
    try {
      const nextPosition =
        links.length > 0 ? Math.max(...links.map((l) => l.position)) + 1 : 0;

      if (!supabase) {
        const now = new Date().toISOString();
        const localItem: LinkItem = {
          id: generateId("link"),
          user_id: profile.id,
          title,
          url: normalized,
          description: newDescription.trim(),
          icon: newIcon,
          is_active: true,
          position: nextPosition,
          click_count: 0,
          created_at: now,
          updated_at: now,
        };
        setLinks((prev) => [...prev, localItem]);
        setNewTitle("");
        setNewUrl("");
        setNewDescription("");
        setNewIcon("link");
        setShowAddLink(false);
        notify("Link added");
        return;
      }

      const { data, error } = await supabase
        .from("links")
        .insert({
          user_id: profile.id,
          title,
          url: normalized,
          description: newDescription.trim(),
          icon: newIcon,
          is_active: true,
          position: nextPosition,
        })
        .select("*")
        .single();

      if (error) {
        notify(error.message, "error");
        return;
      }

      setLinks((prev) => [...prev, data as LinkItem]);
      setNewTitle("");
      setNewUrl("");
      setNewDescription("");
      setNewIcon("link");
      setShowAddLink(false);
      notify("Link added");
    } finally {
      setSavingLink(false);
    }
  };

  const startEditLink = (link: LinkItem) => {
    setEditingLinkId(link.id);
    setEditTitle(link.title);
    setEditUrl(link.url);
    setEditDescription(link.description ?? "");
    setEditIcon(link.icon ?? "link");
  };

  const handleUpdateLink = async (id: string) => {
    const title = editTitle.trim();
    const normalized = normalizeUrl(editUrl);
    if (!title) {
      notify("Link title cannot be empty.", "error");
      return;
    }
    if (!isValidSafeUrl(normalized)) {
      notify("Enter a valid URL (https://...) or email address.", "error");
      return;
    }

    if (!supabase) {
      setLinks((prev) =>
        prev.map((l) =>
          l.id === id
            ? {
                ...l,
                title,
                url: normalized,
                description: editDescription.trim(),
                icon: editIcon,
                updated_at: new Date().toISOString(),
              }
            : l
        )
      );
      setEditingLinkId(null);
      notify("Link updated");
      return;
    }

    const { data, error } = await supabase
      .from("links")
      .update({
        title,
        url: normalized,
        description: editDescription.trim(),
        icon: editIcon,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      notify(error.message, "error");
      return;
    }

    setLinks((prev) =>
      prev.map((l) => (l.id === id ? (data as LinkItem) : l))
    );
    setEditingLinkId(null);
    notify("Link updated");
  };

  const handleToggleActive = async (link: LinkItem) => {
    const nextValue = !link.is_active;
    setLinks((prev) =>
      prev.map((l) => (l.id === link.id ? { ...l, is_active: nextValue } : l))
    );
    if (!supabase) return;
    const { error } = await supabase
      .from("links")
      .update({ is_active: nextValue })
      .eq("id", link.id);
    if (error) {
      setLinks((prev) =>
        prev.map((l) =>
          l.id === link.id ? { ...l, is_active: !nextValue } : l
        )
      );
      notify(error.message, "error");
    }
  };

  const handleDeleteLink = async (id: string) => {
    const prev = links;
    setLinks((curr) => curr.filter((l) => l.id !== id));
    if (!supabase) {
      notify("Link removed");
      return;
    }
    const { error } = await supabase.from("links").delete().eq("id", id);
    if (error) {
      setLinks(prev);
      notify(error.message, "error");
    } else {
      notify("Link removed");
    }
  };

  const handleMoveLink = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= links.length) return;

    const reordered = [...links];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    const updated = reordered.map((item, idx) => ({ ...item, position: idx }));
    setLinks(updated);

    if (!supabase) return;
    const results = await Promise.all(
      updated.map((item) =>
        supabase
          .from("links")
          .update({ position: item.position })
          .eq("id", item.id)
      )
    );
    if (results.some((r) => r.error)) {
      notify("Failed to save new order", "error");
    }
  };

  // --- PROFILE, AVATAR & BACKGROUND UPLOAD ---
  const uploadImageToStorage = async (file: File, prefix: string): Promise<string | null> => {
    if (!supabase) return null;
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const safeExt = ["png", "jpg", "jpeg", "webp", "gif"].includes(ext)
        ? ext
        : "png";
      const path = `${profile.id}/${prefix}-${Date.now()}.${safeExt}`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true, contentType: file.type });
      if (uploadError) return null;
      const {
        data: { publicUrl: url },
      } = supabase.storage.from("avatars").getPublicUrl(path);
      return url;
    } catch {
      return null;
    }
  };

  const handleAvatarUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      notify("Please select a PNG, JPG, WebP, or GIF image.", "error");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      notify("Avatar image must be 2MB or smaller.", "error");
      return;
    }

    setUploadingAvatar(true);
    try {
      let avatarUrl: string | null = null;
      if (supabase) {
        avatarUrl = await uploadImageToStorage(file, "avatar");
      }
      if (!avatarUrl) {
        avatarUrl = await readFileAsDataUrl(file);
      }

      if (supabase && avatarUrl.startsWith("http")) {
        const { error: profileError } = await supabase
          .from("profiles")
          .update({ avatar_url: avatarUrl })
          .eq("id", profile.id);
        if (profileError) {
          notify(profileError.message, "error");
          return;
        }
      }

      setProfile((prev) => ({ ...prev, avatar_url: avatarUrl }));
      notify("Avatar updated");
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemoveAvatar = async () => {
    if (supabase) {
      const { error } = await supabase
        .from("profiles")
        .update({ avatar_url: null })
        .eq("id", profile.id);
      if (error) {
        notify(error.message, "error");
        return;
      }
    }
    setProfile((prev) => ({ ...prev, avatar_url: null }));
    notify("Avatar removed");
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedHandle = normalizeUsername(profile.username);
    const formatErr = validateUsernameFormat(cleanedHandle);
    if (formatErr) {
      notify(formatErr, "error");
      return;
    }

    setSavingProfile(true);
    try {
      if (!supabase) {
        setProfile((prev) => ({
          ...prev,
          username: cleanedHandle,
          display_name: prev.display_name.trim(),
          bio: prev.bio.trim(),
          location: prev.location.trim(),
          updated_at: new Date().toISOString(),
        }));
        notify("Profile saved");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .update({
          username: cleanedHandle,
          display_name: profile.display_name.trim(),
          bio: profile.bio.trim(),
          location: profile.location.trim(),
        })
        .eq("id", profile.id)
        .select("*")
        .single();

      if (error) {
        if (error.code === "23505") {
          notify(`@${cleanedHandle} is already taken.`, "error");
        } else {
          notify(error.message, "error");
        }
        return;
      }

      setProfile(data as Profile);
      notify("Profile saved");
    } finally {
      setSavingProfile(false);
    }
  };

  // --- SOCIALS ---
  const handleSaveSocial = async (platform: SocialPlatform) => {
    const raw = (socialDrafts[platform] ?? "").trim();
    setSavingSocial(platform);
    try {
      if (!raw) {
        const existing = socials.find((s) => s.platform === platform);
        if (existing) {
          if (supabase) {
            const { error } = await supabase
              .from("social_links")
              .delete()
              .eq("id", existing.id);
            if (error) {
              notify(error.message, "error");
              return;
            }
          }
          setSocials((prev) => prev.filter((s) => s.platform !== platform));
          notify("Social link removed");
        }
        return;
      }

      const normalized = normalizeUrl(raw);
      if (!isValidSafeUrl(normalized)) {
        notify("Enter a valid URL or email address.", "error");
        return;
      }

      const existing = socials.find((s) => s.platform === platform);

      if (!supabase) {
        const entry: SocialLink = {
          id: existing?.id ?? generateId("soc"),
          user_id: profile.id,
          platform,
          url: normalized,
          position: existing?.position ?? socials.length,
          created_at: existing?.created_at ?? new Date().toISOString(),
        };
        setSocialDrafts((prev) => ({ ...prev, [platform]: normalized }));
        setSocials((prev) => {
          const idx = prev.findIndex((s) => s.platform === platform);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = entry;
            return copy;
          }
          return [...prev, entry];
        });
        notify("Social icon updated");
        return;
      }

      const { data, error } = await supabase
        .from("social_links")
        .upsert(
          {
            user_id: profile.id,
            platform,
            url: normalized,
            position: existing?.position ?? socials.length,
          },
          { onConflict: "user_id,platform" }
        )
        .select("*")
        .single();

      if (error) {
        notify(error.message, "error");
        return;
      }

      setSocialDrafts((prev) => ({ ...prev, [platform]: normalized }));
      setSocials((prev) => {
        const idx = prev.findIndex((s) => s.platform === platform);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = data as SocialLink;
          return copy;
        }
        return [...prev, data as SocialLink];
      });
      notify("Social icon updated");
    } finally {
      setSavingSocial(null);
    }
  };

  // --- APPEARANCE ---
  const handleThemeChange = async (theme: ThemeId) => {
    const prevTheme = profile.theme;
    setProfile((prev) => ({ ...prev, theme }));
    setExtData((prev) => ({ ...prev, themeOverrides: {} }));
    if (!supabase) {
      notify("Theme saved");
      return;
    }
    const { error } = await supabase
      .from("profiles")
      .update({ theme })
      .eq("id", profile.id);
    if (error) {
      setProfile((prev) => ({ ...prev, theme: prevTheme }));
      notify(error.message, "error");
    } else {
      notify("Theme saved");
    }
  };

  const handleButtonStyleChange = async (button_style: ButtonStyle) => {
    const prevStyle = profile.button_style;
    setProfile((prev) => ({ ...prev, button_style }));
    if (!supabase) {
      notify("Button style saved");
      return;
    }
    const { error } = await supabase
      .from("profiles")
      .update({ button_style })
      .eq("id", profile.id);
    if (error) {
      setProfile((prev) => ({ ...prev, button_style: prevStyle }));
      notify(error.message, "error");
    } else {
      notify("Button style saved");
    }
  };

  const handleSaveCeoTag = async (nextTag: CeoTagMeta) => {
    setProfile((prev) => ({
      ...prev,
      ceo_tag_enabled: nextTag.enabled,
      ceo_title: nextTag.title,
      ceo_relation: nextTag.relation,
      ceo_company: nextTag.company,
      verification_requested: nextTag.verificationRequested,
      verification_note: nextTag.verificationNote,
    }));
    if (!supabase) return;
    // Never send `verified` in client update; DB trigger + RLS enforce DB-only verification.
    const { error } = await supabase
      .from("profiles")
      .update({
        ceo_tag_enabled: nextTag.enabled,
        ceo_title: nextTag.title,
        ceo_relation: nextTag.relation,
        ceo_company: nextTag.company,
        verification_requested: nextTag.verificationRequested,
        verification_note: nextTag.verificationNote,
      })
      .eq("id", profile.id);
    if (error) {
      // Columns may not be migrated yet in older Supabase instances; local copy stays saved.
      notify("Saved locally — apply migration 0003 for cloud sync.");
    }
  };

  const handleSubmitVerificationApp = async (app: VerificationApplication) => {
    setExtData((prev) => ({
      ...prev,
      verificationApplication: app,
      ceoTag: {
        ...prev.ceoTag,
        verificationRequested: true,
        verificationNote: app.tiktokUrl,
      },
    }));

    setProfile((prev) => ({
      ...prev,
      verification_requested: true,
      verification_note: app.tiktokUrl,
    }));

    if (supabase) {
      const { error } = await supabase.from("verification_applications").upsert(
        {
          user_id: profile.id,
          full_name: app.fullName,
          date_of_birth: app.dateOfBirth,
          tiktok_url: app.tiktokUrl,
          tiktok_followers: app.tiktokFollowers,
          instagram_url: app.instagramUrl,
          instagram_followers: app.instagramFollowers,
          facebook_url: app.facebookUrl,
          facebook_followers: app.facebookFollowers,
          youtube_url: app.youtubeUrl,
          youtube_subscribers: app.youtubeSubscribers,
          reason: app.reason,
          status: "pending",
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );
      if (error) {
        notify("Application saved locally — apply migration 0004 for cloud sync.");
        return;
      }
      // Best-effort flag on profile without touching `verified`.
      await supabase
        .from("profiles")
        .update({
          verification_requested: true,
          verification_note: app.tiktokUrl,
        })
        .eq("id", profile.id);
    }

    notify("Verification application submitted for review");
  };

  const handleMessageSent = (msg: CreatorMessage) => {
    setExtData((prev) => ({ ...prev, messages: [msg, ...prev.messages] }));
    notify("New message received in your inbox");
  };

  const handleOrderCreated = (order: ShopOrder) => {
    setExtData((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
      shopItems: prev.shopItems.map((it) =>
        it.id === order.itemId ? { ...it, salesCount: it.salesCount + 1 } : it
      ),
    }));
    notify("Order recorded in your shop dashboard");
  };

  const handleImportJson = (raw: string) => {
    try {
      const parsed = JSON.parse(raw) as {
        profile?: Partial<Profile>;
        links?: LinkItem[];
        socials?: SocialLink[];
        extended?: Partial<ExtendedProfileData>;
      };
      if (parsed.profile) {
        setProfile((prev) => ({ ...prev, ...parsed.profile }));
      }
      if (Array.isArray(parsed.links)) setLinks(parsed.links);
      if (Array.isArray(parsed.socials)) setSocials(parsed.socials);
      if (parsed.extended) {
        setExtData((prev) => ({ ...prev, ...parsed.extended }));
      }
      notify("Profile data imported");
    } catch {
      notify("Invalid JSON file.", "error");
    }
  };

  const handleResetWorkspace = () => {
    const defaults = createDefaultExtendedData(profile);
    setExtData(defaults);
    if (!supabaseConfigured) {
      const fresh = createDefaultLocalWorkspace();
      setProfile(fresh.profile);
      setLinks([]);
      setSocials([]);
      setSocialDrafts({});
    }
  };

  // --- ANALYTICS ---
  const totalClicks = links.reduce((sum, l) => sum + (l.click_count || 0), 0);
  const activeCount = links.filter((l) => l.is_active).length;
  const topLink = useMemo(() => {
    if (links.length === 0) return null;
    return [...links].sort((a, b) => b.click_count - a.click_count)[0];
  }, [links]);
  const totalWeekClicks = clickSeries.reduce((sum, p) => sum + p.clicks, 0);
  const totalRevenue = extData.orders.reduce((sum, o) => sum + o.amount, 0);

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#1D1B18]">
      {/* Studio Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E5DDD0] bg-[#FAF8F4]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="inline-flex items-center gap-2">
              <LinkleafLogo className="h-7 w-7" />
              <span className="hidden font-serif text-lg font-semibold tracking-tight sm:inline">
                Linkleaf
              </span>
            </Link>
            <span className="hidden h-5 w-px bg-[#DFD6C7] sm:inline-block" />
            <Link
              href={`/${profile.username}`}
              target="_blank"
              className="hidden items-center gap-1.5 rounded-full border border-[#DFD6C7] bg-white px-3 py-1 font-mono text-xs text-[#4B443B] transition-colors hover:border-[#1D3C2E] hover:text-[#1D3C2E] md:inline-flex"
            >
              <span>@{profile.username}</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6C7] bg-white px-3 py-1.5 text-xs font-medium text-[#1D1B18] transition-colors hover:bg-[#EFEAE0]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" />
                  <span className="hidden sm:inline">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Copy link</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1D3C2E] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#27513E]"
            >
              <QrCode className="h-3.5 w-3.5" />
              <span>Share</span>
            </button>
            {supabaseConfigured && (
              <form action="/auth/signout" method="POST">
                <button
                  type="submit"
                  title="Sign out"
                  aria-label="Sign out"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#DFD6C7] bg-white text-[#615A50] transition-colors hover:bg-[#EFEAE0] hover:text-[#1D1B18]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Navigation tabs */}
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 border-t border-[#EFEAE0] px-4 sm:px-6">
          <nav
            className="flex items-center gap-1 overflow-x-auto py-2"
            aria-label="Editor sections"
          >
            {(
              [
                { id: "links", label: "Links", icon: Link2 },
                { id: "profile", label: "Profile", icon: User },
                { id: "appearance", label: "Appearance", icon: Palette },
                { id: "shop", label: "Earn", icon: ShoppingBag },
                { id: "messages", label: "Messages", icon: MessageSquare },
                { id: "tools", label: "Tools", icon: Wrench },
                { id: "suggestions", label: "Apps", icon: Sparkles },
                { id: "connectors", label: "Connectors", icon: Plug },
                { id: "analytics", label: "Analytics", icon: BarChart3 },
                { id: "settings", label: "Settings", icon: Settings },
                { id: "account", label: "Account", icon: Shield },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id);
                  setMobileView("edit");
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors sm:px-3.5 sm:text-sm ${
                  tab === id
                    ? "bg-[#1D3C2E] text-white"
                    : "text-[#5C554B] hover:bg-[#EAE4D8] hover:text-[#1D1B18]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() =>
              setMobileView((v) => (v === "edit" ? "preview" : "edit"))
            }
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#D8CFC0] bg-white px-3 py-1.5 text-xs font-medium text-[#1D3C2E] lg:hidden"
          >
            <Smartphone className="h-3.5 w-3.5" />
            {mobileView === "edit" ? "Preview" : "Edit"}
          </button>
        </div>
      </header>

      {/* Main Split Studio */}
      <main className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_390px] lg:gap-10">
        {/* Left column: Editor */}
        <div className={mobileView === "preview" ? "hidden lg:block" : "block"}>
          {profile.verified !== true && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#B6DDFB] bg-[#EFF8FF] px-4 py-3 text-xs text-[#0F4C75]">
              <div className="flex items-center gap-2.5">
                <BadgeCheck className="h-5 w-5 shrink-0 text-[#1D9BF0]" />
                <div>
                  <span className="font-semibold text-[#0F4C75]">
                    {extData.verificationApplication?.status === "pending"
                      ? "Blue verification badge application pending"
                      : "Apply for the blue verification badge"}
                  </span>
                  <span className="ml-1.5 text-[#2C6B97]">
                    {extData.verificationApplication?.status === "pending"
                      ? "Under review by our team."
                      : "Ages 14–18 with TikTok & 10k+ followers/subscribers."}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setVerifyModalOpen(true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#1D9BF0] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1788D4]"
              >
                <BadgeCheck className="h-3.5 w-3.5" />
                {extData.verificationApplication?.status === "pending"
                  ? "View / edit"
                  : "Apply now"}
              </button>
            </div>
          )}

          {/* LINKS TAB */}
          {tab === "links" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-serif text-2xl font-semibold tracking-tight">
                    Your links
                  </h1>
                  <p className="text-sm text-[#615A50]">
                    Add, preview, reorder, or toggle links — changes update live.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddLink((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1D3C2E] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#27513E]"
                >
                  {showAddLink ? (
                    <>
                      <X className="h-4 w-4" />
                      Cancel
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Add link
                    </>
                  )}
                </button>
              </div>

              {showAddLink && (
                <form
                  onSubmit={handleAddLink}
                  className="rounded-3xl border border-[#DFD6C7] bg-white p-5 shadow-xs sm:p-6"
                >
                  <h2 className="text-sm font-semibold text-[#1D1B18]">
                    New link
                  </h2>
                  <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#5C554B]">
                        Title
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="My portfolio"
                        className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 text-sm focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 flex items-center justify-between text-xs font-medium text-[#5C554B]">
                        <span>Destination URL</span>
                        {newUrl.trim() && (() => {
                          const p = detectPlatformFromUrl(newUrl);
                          return p ? (
                            <span className="text-[11px] font-semibold text-[#1D3C2E]">
                              Auto favicon: {p.label}
                            </span>
                          ) : null;
                        })()}
                      </label>
                      <div className="flex items-center gap-2">
                        {newUrl.trim() && (
                          <AutoFaviconBadge
                            url={newUrl}
                            fallbackIcon={newIcon}
                            size="sm"
                            rounded="10px"
                          />
                        )}
                        <input
                          type="text"
                          required
                          value={newUrl}
                          onChange={(e) => setNewUrl(e.target.value)}
                          placeholder="https://facebook.com/yourpage"
                          className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 font-mono text-xs focus:border-[#1D3C2E] focus:bg-white focus:outline-none sm:text-sm"
                        />
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-[#5C554B]">
                        Subtitle <span className="text-[#948B7E]">(optional)</span>
                      </label>
                      <input
                        type="text"
                        maxLength={120}
                        value={newDescription}
                        onChange={(e) => setNewDescription(e.target.value)}
                        placeholder="Short note shown beneath the title"
                        className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 text-sm focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <span className="mb-2 block text-xs font-medium text-[#5C554B]">
                      Icon
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {LINK_ICON_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setNewIcon(opt.id)}
                          title={opt.label}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs transition-colors ${
                            newIcon === opt.id
                              ? "border-[#1D3C2E] bg-[#1D3C2E] text-white"
                              : "border-[#E5DDD0] bg-[#FAF8F4] text-[#4B443B] hover:bg-[#EFEAE0]"
                          }`}
                        >
                          <LinkIcon name={opt.id} className="h-3.5 w-3.5" />
                          <span>{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
                    {newUrl.trim() && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewLinkModal({
                            url: normalizeUrl(newUrl),
                            title: newTitle.trim() || "Untitled link",
                            description: newDescription.trim(),
                            icon: newIcon,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6C7] bg-[#FAF8F4] px-4 py-2 text-xs font-medium text-[#1D1B18] hover:bg-[#EFEAE0]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Preview link
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={savingLink}
                      className="inline-flex items-center gap-2 rounded-full bg-[#1D3C2E] px-5 py-2 text-sm font-medium text-white hover:bg-[#27513E] disabled:opacity-60"
                    >
                      {savingLink ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Plus className="h-4 w-4" />
                      )}
                      Save link
                    </button>
                  </div>
                </form>
              )}

              {links.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-[#D8CFC0] bg-white/70 p-10 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF4EE] text-[#1D3C2E]">
                    <Link2 className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-serif text-lg font-semibold">
                    No links yet
                  </h3>
                  <p className="mt-1 text-sm text-[#615A50]">
                    Add your website, newsletter, shop, or booking page above.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {links.map((link, index) => {
                    const isEditing = editingLinkId === link.id;
                    return (
                      <div
                        key={link.id}
                        className={`rounded-2xl border bg-white p-4 transition-all ${
                          link.is_active
                            ? "border-[#E5DDD0] shadow-xs"
                            : "border-[#EAE4D8] opacity-70"
                        }`}
                      >
                        {isEditing ? (
                          <div className="space-y-3">
                            <div className="grid gap-3 sm:grid-cols-2">
                              <input
                                type="text"
                                maxLength={80}
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                placeholder="Title"
                                className="rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-2 text-sm focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
                              />
                              <div className="flex items-center gap-2">
                                {editUrl.trim() && (
                                  <AutoFaviconBadge
                                    url={editUrl}
                                    fallbackIcon={editIcon}
                                    size="sm"
                                    rounded="10px"
                                  />
                                )}
                                <input
                                  type="text"
                                  value={editUrl}
                                  onChange={(e) => setEditUrl(e.target.value)}
                                  placeholder="https://..."
                                  className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-2 font-mono text-xs focus:border-[#1D3C2E] focus:bg-white focus:outline-none sm:text-sm"
                                />
                              </div>
                            </div>
                            <input
                              type="text"
                              maxLength={120}
                              value={editDescription}
                              onChange={(e) => setEditDescription(e.target.value)}
                              placeholder="Optional subtitle"
                              className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-2 text-sm focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
                            />
                            <div className="flex flex-wrap gap-1.5">
                              {LINK_ICON_OPTIONS.map((opt) => (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => setEditIcon(opt.id)}
                                  title={opt.label}
                                  className={`rounded-lg border p-1.5 ${
                                    editIcon === opt.id
                                      ? "border-[#1D3C2E] bg-[#1D3C2E] text-white"
                                      : "border-[#E5DDD0] bg-[#FAF8F4] text-[#5C554B]"
                                  }`}
                                >
                                  <LinkIcon name={opt.id} className="h-3.5 w-3.5" />
                                </button>
                              ))}
                            </div>
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingLinkId(null)}
                                className="rounded-full border border-[#DFD6C7] px-3.5 py-1.5 text-xs font-medium text-[#5C554B]"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleUpdateLink(link.id)}
                                className="inline-flex items-center gap-1 rounded-full bg-[#1D3C2E] px-4 py-1.5 text-xs font-medium text-white"
                              >
                                <Save className="h-3.5 w-3.5" />
                                Save
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-start gap-3">
                              <div className="flex flex-col gap-0.5 pt-0.5">
                                <button
                                  type="button"
                                  disabled={index === 0}
                                  onClick={() => handleMoveLink(index, -1)}
                                  aria-label="Move link up"
                                  className="rounded p-0.5 text-[#7A7165] hover:bg-[#EFEAE0] hover:text-[#1D1B18] disabled:opacity-25"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={index === links.length - 1}
                                  onClick={() => handleMoveLink(index, 1)}
                                  aria-label="Move link down"
                                  className="rounded p-0.5 text-[#7A7165] hover:bg-[#EFEAE0] hover:text-[#1D1B18] disabled:opacity-25"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              <AutoFaviconBadge
                                url={link.url}
                                fallbackIcon={link.icon}
                                size="md"
                                rounded="12px"
                              />

                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <h3 className="truncate text-sm font-semibold text-[#1D1B18]">
                                    {link.title}
                                  </h3>
                                  {!link.is_active && (
                                    <span className="rounded-full bg-[#EFEAE0] px-2 py-0.5 text-[10px] font-medium text-[#6B6358]">
                                      Hidden
                                    </span>
                                  )}
                                </div>
                                <p className="truncate font-mono text-xs text-[#7A7165]">
                                  {link.url}
                                </p>
                                <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#2F5D46]">
                                  <MousePointerClick className="h-3 w-3" />
                                  {link.click_count} click
                                  {link.click_count === 1 ? "" : "s"}
                                </div>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewLinkModal({
                                    url: link.url,
                                    title: link.title,
                                    description: link.description,
                                    icon: link.icon,
                                  })
                                }
                                title="Preview link card"
                                aria-label="Preview link card"
                                className="rounded-full p-2 text-[#615A50] transition-colors hover:bg-[#EFEAE0] hover:text-[#1D1B18]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => startEditLink(link)}
                                title="Edit link"
                                aria-label="Edit link"
                                className="rounded-full p-2 text-[#615A50] transition-colors hover:bg-[#EFEAE0] hover:text-[#1D1B18]"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleActive(link)}
                                title={link.is_active ? "Hide link" : "Show link"}
                                aria-label={link.is_active ? "Hide link" : "Show link"}
                                className="rounded-full p-2 text-[#615A50] transition-colors hover:bg-[#EFEAE0] hover:text-[#1D1B18]"
                              >
                                {link.is_active ? (
                                  <Eye className="h-3.5 w-3.5" />
                                ) : (
                                  <EyeOff className="h-3.5 w-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteLink(link.id)}
                                title="Delete link"
                                aria-label="Delete link"
                                className="rounded-full p-2 text-[#8C6D68] transition-colors hover:bg-red-50 hover:text-red-700"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* PROFILE TAB */}
          {tab === "profile" && (
            <div className="space-y-6">
              <div>
                <h1 className="font-serif text-2xl font-semibold tracking-tight">
                  Profile & socials
                </h1>
                <p className="text-sm text-[#615A50]">
                  Customize how visitors see you at{" "}
                  <span className="font-mono text-xs text-[#1D3C2E]">
                    /{profile.username}
                  </span>
                  .
                </p>
              </div>

              <form
                onSubmit={handleSaveProfile}
                className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-center gap-5 border-b border-[#EFEAE0] pb-6">
                  <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-[#E5DDD0] bg-[#EEF4EE] text-[#1D3C2E]">
                    {profile.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={profile.avatar_url}
                        alt={profile.display_name || profile.username}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-serif text-2xl font-semibold">
                        {getInitials(
                          profile.display_name || profile.username,
                          profile.username
                        )}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        onChange={handleAvatarUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={uploadingAvatar}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#1D3C2E] px-4 py-2 text-xs font-medium text-white hover:bg-[#27513E] disabled:opacity-60"
                      >
                        {uploadingAvatar ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Camera className="h-3.5 w-3.5" />
                        )}
                        Upload photo
                      </button>
                      {profile.avatar_url && (
                        <button
                          type="button"
                          onClick={handleRemoveAvatar}
                          className="rounded-full border border-[#DFD6C7] px-3.5 py-2 text-xs font-medium text-[#615A50] hover:bg-[#F5F1E9]"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-[#7A7165]">
                      PNG, JPG, WebP, or GIF up to 2 MB
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#4B443B]">
                      Display name
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={profile.display_name}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          display_name: e.target.value,
                        }))
                      }
                      placeholder="Your name"
                      className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label className="block text-xs font-medium text-[#4B443B]">
                        Username handle
                      </label>
                      <a
                        href={ACCOUNT_DOCS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#1D3C2E] underline underline-offset-4 hover:text-[#2F5D46]"
                      >
                        Change username
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <div className="flex items-center rounded-xl border border-[#D8CFC0] bg-[#EFEAE0]/60 px-3.5 py-2.5 text-[#5C554B]">
                      <span className="font-mono text-sm text-[#7A7165]">@</span>
                      <input
                        type="text"
                        readOnly
                        value={profile.username}
                        className="w-full cursor-not-allowed bg-transparent pl-1 font-mono text-sm focus:outline-none"
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-[#7A7165]">
                      To change your username, visit the{" "}
                      <a
                        href={ACCOUNT_DOCS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[#1D3C2E] underline underline-offset-2 hover:text-[#2F5D46]"
                      >
                        account portal
                      </a>
                      .
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="text-xs font-medium text-[#4B443B]">
                        Bio
                      </label>
                      <span className="font-mono text-[11px] text-[#7A7165]">
                        {profile.bio.length}/240
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      maxLength={240}
                      value={profile.bio}
                      onChange={(e) =>
                        setProfile((prev) => ({ ...prev, bio: e.target.value }))
                      }
                      placeholder="Tell people what you build, write, or share."
                      className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#4B443B]">
                      Location
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={profile.location}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          location: e.target.value,
                        }))
                      }
                      placeholder="Nairobi, KE"
                      className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#4B443B]">
                      Account email
                    </label>
                    <input
                      type="text"
                      disabled
                      value={userEmail || "Local workspace"}
                      className="w-full rounded-xl border border-[#EAE4D8] bg-[#F4EFE6] px-3.5 py-2.5 text-sm text-[#7A7165]"
                    />
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1D3C2E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#27513E] disabled:opacity-60"
                  >
                    {savingProfile ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    Save profile
                  </button>
                </div>
              </form>

              <CeoTagCard
                ceoTag={extData.ceoTag}
                verifiedFromDb={profile.verified === true}
                verificationApplication={extData.verificationApplication}
                username={profile.username}
                supabaseConfigured={supabaseConfigured}
                onChange={(ceoTag) => setExtData((prev) => ({ ...prev, ceoTag }))}
                onSaveToDb={handleSaveCeoTag}
                onOpenVerificationApp={() => setVerifyModalOpen(true)}
                notify={notify}
              />

              <BackgroundBlendControl
                background={extData.background}
                onChange={(background) => setExtData((prev) => ({ ...prev, background }))}
                onUploadFile={(file) => uploadImageToStorage(file, "bg")}
                notify={notify}
              />

              <div className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-xs">
                <h2 className="font-serif text-lg font-semibold">Social icons</h2>
                <p className="mt-0.5 text-xs text-[#615A50]">
                  Add links to show crisp icon buttons right under your bio.
                </p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {SOCIAL_PLATFORMS.map((platform) => {
                    const value = socialDrafts[platform.id] ?? "";
                    const isBusy = savingSocial === platform.id;
                    return (
                      <div
                        key={platform.id}
                        className="flex items-center gap-2 rounded-2xl border border-[#EAE4D8] bg-[#FAF8F4] p-2 pl-3"
                      >
                        <SocialIcon
                          platform={platform.id}
                          className="h-4 w-4 shrink-0 text-[#2F5D46]"
                        />
                        <input
                          type="text"
                          value={value}
                          onChange={(e) =>
                            setSocialDrafts((prev) => ({
                              ...prev,
                              [platform.id]: e.target.value,
                            }))
                          }
                          placeholder={platform.label}
                          aria-label={`${platform.label} URL`}
                          className="min-w-0 flex-1 bg-transparent font-mono text-xs text-[#1D1B18] placeholder:font-sans placeholder:text-[#9C9385] focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleSaveSocial(platform.id)}
                          className="shrink-0 rounded-full bg-white px-3 py-1 text-[11px] font-medium text-[#1D3C2E] shadow-xs transition-colors hover:bg-[#1D3C2E] hover:text-white disabled:opacity-60"
                        >
                          {isBusy ? "…" : "Save"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* APPEARANCE TAB */}
          {tab === "appearance" && (
            <div className="space-y-6">
              <div>
                <h1 className="font-serif text-2xl font-semibold tracking-tight">
                  Appearance & theme visualizer
                </h1>
                <p className="text-sm text-[#615A50]">
                  Pick a theme, remix color tokens, blend a background image, and tune RTL motion.
                </p>
              </div>

              <ThemeVisualizer
                themeId={profile.theme}
                overrides={extData.themeOverrides}
                animation={extData.settings.animation}
                onChangeOverrides={(themeOverrides) =>
                  setExtData((prev) => ({ ...prev, themeOverrides }))
                }
                onReplayAnimation={replayAnimation}
              />

              <BackgroundBlendControl
                background={extData.background}
                onChange={(background) => setExtData((prev) => ({ ...prev, background }))}
                onUploadFile={(file) => uploadImageToStorage(file, "bg")}
                notify={notify}
              />

              <div className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-xs">
                <h2 className="text-sm font-semibold text-[#1D1B18]">Color theme</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                  {THEME_LIST.map((t) => {
                    const selected = profile.theme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleThemeChange(t.id)}
                        className={`group rounded-2xl border p-3 text-left transition-all ${
                          selected
                            ? "border-[#1D3C2E] ring-2 ring-[#A7E08E]/60"
                            : "border-[#E5DDD0] hover:border-[#BFAEA0]"
                        }`}
                      >
                        <div
                          className="flex h-20 flex-col items-center justify-center gap-1.5 rounded-xl border p-2"
                          style={{
                            backgroundImage: t.pageBgStyle,
                            borderColor: t.cardBorder,
                          }}
                        >
                          <div
                            className="h-2.5 w-10 rounded-full"
                            style={{ backgroundColor: t.accentSwatch }}
                          />
                          <div
                            className="h-4 w-full rounded-md border"
                            style={{
                              backgroundColor: t.cardBg,
                              borderColor: t.cardBorder,
                            }}
                          />
                          <div
                            className="h-4 w-full rounded-md border"
                            style={{
                              backgroundColor: t.cardBg,
                              borderColor: t.cardBorder,
                            }}
                          />
                        </div>
                        <div className="mt-2.5 flex items-center justify-between">
                          <div>
                            <div className="text-sm font-medium text-[#1D1B18]">
                              {t.name}
                            </div>
                            <div className="text-[11px] text-[#7A7165]">
                              {t.tagline}
                            </div>
                          </div>
                          {selected && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1D3C2E] text-white">
                              <Check className="h-3 w-3" />
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-xs">
                <h2 className="text-sm font-semibold text-[#1D1B18]">Button shape</h2>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {BUTTON_STYLES.map((style) => {
                    const selected = profile.button_style === style.id;
                    return (
                      <button
                        key={style.id}
                        type="button"
                        onClick={() => handleButtonStyleChange(style.id)}
                        className={`rounded-2xl border p-4 text-center transition-all ${
                          selected
                            ? "border-[#1D3C2E] bg-[#F4F8F4] ring-2 ring-[#A7E08E]/60"
                            : "border-[#E5DDD0] bg-[#FAF8F4] hover:bg-white"
                        }`}
                      >
                        <div
                          className="mx-auto h-9 w-full border border-[#1D1B18] bg-white"
                          style={{
                            borderRadius: style.previewRadius,
                            boxShadow:
                              style.id === "shadow" ? "3px 3px 0px #1D1B18" : "none",
                          }}
                        />
                        <div className="mt-2.5 text-xs font-medium text-[#1D1B18]">
                          {style.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-[#1D1B18]">
                      Display direction & animation
                    </h2>
                    <p className="mt-0.5 text-xs text-[#615A50]">
                      Animate your profile from right to left and toggle RTL layout.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {(["ltr", "rtl"] as const).map((dir) => (
                      <button
                        key={dir}
                        type="button"
                        onClick={() => {
                          setExtData((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, direction: dir },
                          }));
                          replayAnimation();
                        }}
                        className={`rounded-full px-3 py-1 text-xs font-medium uppercase ${
                          extData.settings.direction === dir
                            ? "bg-[#1D3C2E] text-white"
                            : "bg-[#F4EFE6] text-[#5B544B]"
                        }`}
                      >
                        {dir}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2 md:grid-cols-4">
                  {ANIMATION_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setExtData((prev) => ({
                          ...prev,
                          settings: {
                            ...prev.settings,
                            animation: opt.id as DisplayAnimation,
                          },
                        }));
                        replayAnimation();
                      }}
                      className={`rounded-2xl border p-3 text-left transition-all ${
                        extData.settings.animation === opt.id
                          ? "border-[#1D3C2E] bg-[#F4F8F4] ring-2 ring-[#A7E08E]/60"
                          : "border-[#E5DDD0] bg-[#FAF8F4] hover:bg-white"
                      }`}
                    >
                      <div className="text-xs font-semibold text-[#1D1B18]">
                        {opt.label}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#7A7165]">
                        {opt.description}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SHOP / EARN TAB */}
          {tab === "shop" && (
            <ShopTab
              items={extData.shopItems}
              orders={extData.orders}
              discounts={extData.discounts}
              onChangeItems={(shopItems) =>
                setExtData((prev) => ({ ...prev, shopItems }))
              }
              onChangeDiscounts={(discounts) =>
                setExtData((prev) => ({ ...prev, discounts }))
              }
              notify={notify}
            />
          )}

          {/* MESSAGES TAB */}
          {tab === "messages" && (
            <MessagesTab
              messages={extData.messages}
              broadcasts={extData.broadcasts}
              onChangeMessages={(messages) =>
                setExtData((prev) => ({ ...prev, messages }))
              }
              onChangeBroadcasts={(broadcasts) =>
                setExtData((prev) => ({ ...prev, broadcasts }))
              }
              notify={notify}
            />
          )}

          {/* CREATOR TOOLS TAB */}
          {tab === "tools" && (
            <ToolsTab
              audience={extData.audience}
              scheduledPosts={extData.scheduledPosts}
              autoReplies={extData.autoReplies}
              onChangeAudience={(audience) =>
                setExtData((prev) => ({ ...prev, audience }))
              }
              onChangePosts={(scheduledPosts) =>
                setExtData((prev) => ({ ...prev, scheduledPosts }))
              }
              onChangeReplies={(autoReplies) =>
                setExtData((prev) => ({ ...prev, autoReplies }))
              }
              username={profile.username}
              verifiedFromDb={profile.verified === true}
              verificationPending={
                extData.verificationApplication?.status === "pending"
              }
              onOpenVerificationApp={() => setVerifyModalOpen(true)}
              notify={notify}
            />
          )}

          {/* CREATOR APP SUGGESTIONS TAB */}
          {tab === "suggestions" && (
            <SuggestionsTab
              suggestions={extData.suggestions}
              onChange={(suggestions) =>
                setExtData((prev) => ({ ...prev, suggestions }))
              }
              notify={notify}
            />
          )}

          {/* CONNECTORS TAB */}
          {tab === "connectors" && (
            <ConnectorsTab
              connectors={extData.connectors}
              onChange={(connectors) =>
                setExtData((prev) => ({ ...prev, connectors }))
              }
              notify={notify}
            />
          )}

          {/* ANALYTICS TAB */}
          {tab === "analytics" && (
            <div className="space-y-6">
              <div>
                <h1 className="font-serif text-2xl font-semibold tracking-tight">
                  Analytics & shop dashboard
                </h1>
                <p className="text-sm text-[#615A50]">
                  Interactive visualizations you can remix, export, and share.
                </p>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-4">
                <div className="rounded-3xl border border-[#E5DDD0] bg-white p-5 shadow-xs">
                  <div className="text-xs font-medium text-[#7A7165]">Total clicks</div>
                  <div className="mt-2 font-serif text-3xl font-semibold">{totalClicks}</div>
                  <div className="mt-1 text-[11px] text-[#2F5D46]">
                    {totalWeekClicks} in last 7 days
                  </div>
                </div>
                <div className="rounded-3xl border border-[#E5DDD0] bg-white p-5 shadow-xs">
                  <div className="text-xs font-medium text-[#7A7165]">Shop revenue</div>
                  <div className="mt-2 font-serif text-3xl font-semibold">
                    {formatMoney(totalRevenue)}
                  </div>
                  <div className="mt-1 text-[11px] text-[#2F5D46]">
                    {extData.orders.length} order{extData.orders.length === 1 ? "" : "s"}
                  </div>
                </div>
                <div className="rounded-3xl border border-[#E5DDD0] bg-white p-5 shadow-xs">
                  <div className="text-xs font-medium text-[#7A7165]">Active links</div>
                  <div className="mt-2 font-serif text-3xl font-semibold">{activeCount}</div>
                  <div className="mt-1 text-[11px] text-[#7A7165]">
                    of {links.length} total
                  </div>
                </div>
                <div className="rounded-3xl border border-[#E5DDD0] bg-white p-5 shadow-xs">
                  <div className="text-xs font-medium text-[#7A7165]">Top link</div>
                  <div className="mt-2 truncate font-serif text-xl font-semibold">
                    {topLink && topLink.click_count > 0 ? topLink.title : "—"}
                  </div>
                  <div className="mt-1 text-[11px] text-[#7A7165]">
                    {topLink ? `${topLink.click_count} clicks` : "Add a link"}
                  </div>
                </div>
              </div>

              <AnalyticsCharts
                clickSeries={clickSeries}
                links={links}
                orders={extData.orders}
                prefs={extData.vizPrefs}
                onChangePrefs={(vizPrefs) =>
                  setExtData((prev) => ({ ...prev, vizPrefs }))
                }
                username={profile.username}
              />

              <div className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-xs">
                <h2 className="text-sm font-semibold text-[#1D1B18]">Link performance</h2>
                {links.length === 0 ? (
                  <p className="mt-3 text-sm text-[#7A7165]">No links to measure yet.</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {[...links]
                      .sort((a, b) => b.click_count - a.click_count)
                      .map((link) => {
                        const pct =
                          totalClicks > 0
                            ? Math.round((link.click_count / totalClicks) * 100)
                            : 0;
                        return (
                          <div key={link.id}>
                            <div className="flex items-center justify-between text-xs">
                              <span className="truncate font-medium text-[#1D1B18]">
                                {link.title}
                              </span>
                              <span className="ml-3 shrink-0 font-mono text-[#615A50]">
                                {link.click_count} ({pct}%)
                              </span>
                            </div>
                            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F0ECE2]">
                              <div
                                className="h-full rounded-full bg-[#2F5D46] transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SETTINGS TAB */}
          {tab === "settings" && (
            <SettingsTab
              settings={extData.settings}
              onChange={(settings) =>
                setExtData((prev) => ({ ...prev, settings }))
              }
              profile={profile}
              links={links}
              socials={socials}
              extData={extData}
              onImportJson={handleImportJson}
              onResetExtended={() => {
                setExtData(createDefaultExtendedData(profile));
                notify("Customizations reset");
              }}
              onReplayAnimation={replayAnimation}
              notify={notify}
            />
          )}

          {/* ACCOUNT TAB */}
          {tab === "account" && (
            <AccountTab
              userEmail={userEmail}
              username={profile.username}
              supabaseConfigured={supabaseConfigured}
              onUpdatePassword={
                supabase
                  ? async (pw) => {
                      const { error } = await supabase.auth.updateUser({
                        password: pw,
                      });
                      if (error) throw error;
                    }
                  : undefined
              }
              onSignOutLocal={() => router.push("/")}
              onResetWorkspace={handleResetWorkspace}
              notify={notify}
            />
          )}
        </div>

        {/* Right column: Sticky Profile Preview with Layout Switcher */}
        <aside
          className={`${
            mobileView === "edit" ? "hidden lg:flex" : "flex"
          } flex-col items-center lg:sticky lg:top-32 lg:self-start`}
        >
          <div className="mb-3 flex w-full max-w-[356px] items-center justify-between gap-2 text-xs text-[#6B6358]">
            <span className="font-medium">Live preview</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={replayAnimation}
                title="Replay entrance animation"
                className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#DFD6C7] bg-white text-[#1D3C2E] hover:bg-[#EFEAE0]"
              >
                <Play className="h-2.5 w-2.5" />
              </button>
              <Link
                href={`/${profile.username}`}
                target="_blank"
                className="inline-flex items-center gap-1 font-mono text-[11px] text-[#1D3C2E] hover:underline"
              >
                /{profile.username}
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Preview Design Switcher */}
          <div className="mb-3 flex w-full max-w-[356px] items-center justify-between gap-1 rounded-full border border-[#E5DDD0] bg-white/90 p-1">
            {(
              [
                { id: "phone", label: "Phone" },
                { id: "card", label: "Card" },
                { id: "browser", label: "Browser" },
                { id: "compact", label: "Compact" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPreviewLayout(opt.id)}
                className={`flex-1 rounded-full px-2 py-1 text-[11px] font-medium transition-colors ${
                  previewLayout === opt.id
                    ? "bg-[#1D3C2E] text-white"
                    : "text-[#615A50] hover:bg-[#F4EFE6]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {previewLayout === "phone" && (
            <div className="relative w-full max-w-[332px] rounded-[42px] border-[8px] border-[#1D1B18] bg-[#1D1B18] p-1 shadow-[0_28px_60px_-24px_rgba(29,27,24,0.38)]">
              <div className="pointer-events-none absolute top-3 left-1/2 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-[#1D1B18]" />
              <div className="preview-scroll h-[610px] w-full overflow-y-auto rounded-[32px]">
                <ProfileView
                  profile={profile}
                  links={links}
                  socials={socials}
                  preview
                  background={extData.background}
                  themeOverrides={extData.themeOverrides}
                  settings={extData.settings}
                  shopItems={extData.shopItems}
                  suggestions={extData.suggestions}
                  ceoTag={extData.ceoTag}
                  broadcasts={extData.broadcasts}
                  discounts={extData.discounts}
                  animationKey={animationKey}
                  onOrderCreated={handleOrderCreated}
                  onMessageSent={handleMessageSent}
                />
              </div>
            </div>
          )}

          {previewLayout === "card" && (
            <div className="preview-scroll h-[610px] w-full max-w-[356px] overflow-y-auto rounded-3xl border border-[#DFD6C7] shadow-[0_22px_50px_-22px_rgba(29,27,24,0.3)]">
              <ProfileView
                profile={profile}
                links={links}
                socials={socials}
                preview
                background={extData.background}
                themeOverrides={extData.themeOverrides}
                settings={extData.settings}
                shopItems={extData.shopItems}
                suggestions={extData.suggestions}
                ceoTag={extData.ceoTag}
                broadcasts={extData.broadcasts}
                discounts={extData.discounts}
                animationKey={animationKey}
                onOrderCreated={handleOrderCreated}
                onMessageSent={handleMessageSent}
              />
            </div>
          )}

          {previewLayout === "browser" && (
            <div className="w-full max-w-[368px] overflow-hidden rounded-2xl border border-[#D8CFC0] bg-white shadow-[0_22px_50px_-22px_rgba(29,27,24,0.28)]">
              <div className="flex items-center gap-2 border-b border-[#E5DDD0] bg-[#FAF8F4] px-3 py-2">
                <div className="flex gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#DFD6C7]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#DFD6C7]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#DFD6C7]" />
                </div>
                <div className="min-w-0 flex-1 truncate rounded-full border border-[#E5DDD0] bg-white px-2.5 py-0.5 text-center font-mono text-[10px] text-[#6B6358]">
                  linkleaf/{profile.username}
                </div>
              </div>
              <div className="preview-scroll h-[565px] overflow-y-auto">
                <ProfileView
                  profile={profile}
                  links={links}
                  socials={socials}
                  preview
                  background={extData.background}
                  themeOverrides={extData.themeOverrides}
                  settings={extData.settings}
                  shopItems={extData.shopItems}
                  suggestions={extData.suggestions}
                  ceoTag={extData.ceoTag}
                  broadcasts={extData.broadcasts}
                  discounts={extData.discounts}
                  animationKey={animationKey}
                  onOrderCreated={handleOrderCreated}
                  onMessageSent={handleMessageSent}
                />
              </div>
            </div>
          )}

          {previewLayout === "compact" && (
            <div className="preview-scroll h-[460px] w-full max-w-[320px] overflow-y-auto rounded-[28px] border-2 border-[#1D3C2E]/20 shadow-lg">
              <ProfileView
                profile={profile}
                links={links}
                socials={socials}
                preview
                background={extData.background}
                themeOverrides={extData.themeOverrides}
                settings={extData.settings}
                shopItems={extData.shopItems}
                suggestions={extData.suggestions}
                ceoTag={extData.ceoTag}
                broadcasts={extData.broadcasts}
                discounts={extData.discounts}
                animationKey={animationKey}
                onOrderCreated={handleOrderCreated}
                onMessageSent={handleMessageSent}
              />
            </div>
          )}
        </aside>
      </main>

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-medium shadow-lg ${
            toast.tone === "error"
              ? "bg-red-700 text-white"
              : "bg-[#1D3C2E] text-white"
          }`}
        >
          {toast.tone === "ok" && <Check className="h-3.5 w-3.5 text-[#A7E08E]" />}
          <span>{toast.message}</span>
        </div>
      )}

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        url={publicUrl}
        username={profile.username}
        displayName={profile.display_name || `@${profile.username}`}
      />

      {previewLinkModal && (
        <LinkPreviewModal
          open={Boolean(previewLinkModal)}
          onClose={() => setPreviewLinkModal(null)}
          url={previewLinkModal.url}
          title={previewLinkModal.title}
          description={previewLinkModal.description}
          icon={previewLinkModal.icon}
          themeId={profile.theme}
          buttonStyle={profile.button_style}
          themeOverrides={extData.themeOverrides}
        />
      )}

      {verifyModalOpen && (
        <VerificationApplicationModal
          open={verifyModalOpen}
          onClose={() => setVerifyModalOpen(false)}
          existing={extData.verificationApplication}
          defaultFullName={profile.display_name}
          username={profile.username}
          supabaseConfigured={supabaseConfigured}
          onSubmitApplication={handleSubmitVerificationApp}
        />
      )}
    </div>
  );
}
