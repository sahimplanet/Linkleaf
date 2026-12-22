"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Eye,
  MapPin,
  Megaphone,
  Send,
  Share2,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import type {
  BackgroundSettings,
  BroadcastItem,
  CeoTagMeta,
  CreatorMessage,
  CreatorSuggestion,
  DiscountCode,
  DisplayAnimation,
  LinkItem,
  Profile,
  ProfileSettings,
  ShopItem,
  ShopOrder,
  SocialLink,
  TextDirection,
  ThemeOverrides,
} from "@/lib/types";
import { getButtonRadius, getTheme, hexToRgb, withAlpha } from "@/lib/themes";
import {
  formatMoney,
  generateId,
  loadExtendedData,
  saveExtendedData,
} from "@/lib/extended-store";
import { getInitials } from "@/lib/validation";
import { LinkIcon, LinkleafLogo, SocialIcon } from "./icons";
import { ShareModal } from "./share-modal";
import { LinkPreviewModal } from "./link-preview-card";

interface ProfileViewProps {
  profile: Profile;
  links: LinkItem[];
  socials: SocialLink[];
  /** True inside editor phone mockup or landing demo (disables click tracking & full-page chrome) */
  preview?: boolean;
  /** Optional public URL used by the Share/QR modal */
  shareUrl?: string;
  /** Live overrides passed from Studio editor */
  background?: BackgroundSettings;
  themeOverrides?: ThemeOverrides;
  settings?: Partial<ProfileSettings>;
  shopItems?: ShopItem[];
  suggestions?: CreatorSuggestion[];
  ceoTag?: CeoTagMeta;
  broadcasts?: BroadcastItem[];
  discounts?: DiscountCode[];
  /** Increment to replay entrance animations */
  animationKey?: number;
  /** Callback when a visitor submits a quick-buy order */
  onOrderCreated?: (order: ShopOrder) => void;
  /** Callback when a visitor clicks a suggestion */
  onSuggestionClick?: (id: string) => void;
  /** Callback when a visitor sends a message */
  onMessageSent?: (msg: CreatorMessage) => void;
}

export function ProfileView({
  profile,
  links,
  socials,
  preview = false,
  shareUrl,
  background,
  themeOverrides,
  settings,
  shopItems,
  suggestions,
  ceoTag,
  broadcasts,
  discounts,
  animationKey = 0,
  onOrderCreated,
  onSuggestionClick,
  onMessageSent,
}: ProfileViewProps) {
  const [shareOpen, setShareOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<"links" | "shop" | "apps">("links");
  const [previewingLink, setPreviewingLink] = useState<LinkItem | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<ShopItem | null>(null);
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerNote, setBuyerNote] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [orderDone, setOrderDone] = useState(false);
  const [warningAccepted, setWarningAccepted] = useState(false);
  const [msgOpen, setMsgOpen] = useState(false);
  const [msgName, setMsgName] = useState("");
  const [msgEmail, setMsgEmail] = useState("");
  const [msgBody, setMsgBody] = useState("");
  const [msgSent, setMsgSent] = useState(false);

  // Hydrate persisted extended customizations on standalone public profile pages
  const [storedExt, setStoredExt] = useState<ReturnType<typeof loadExtendedData> | null>(
    null
  );

  useEffect(() => {
    if (!preview && !background && !settings && !shopItems && !suggestions) {
      let active = true;
      queueMicrotask(() => {
        if (active) {
          setStoredExt(loadExtendedData(profile.username, profile));
        }
      });
      return () => {
        active = false;
      };
    }
  }, [preview, background, settings, shopItems, suggestions, profile]);

  const effectiveBg: BackgroundSettings = background ??
    storedExt?.background ?? {
      imageUrl: null,
      blendMode: "soft-light",
      overlayOpacity: 0.55,
      blur: 0,
      cardOpacity: 0.9,
    };

  const effectiveOverrides: ThemeOverrides =
    themeOverrides ?? storedExt?.themeOverrides ?? {};

  const direction: TextDirection =
    settings?.direction ?? storedExt?.settings.direction ?? "ltr";
  const animation: DisplayAnimation =
    settings?.animation ?? storedExt?.settings.animation ?? "none";
  const showLinkPreviewBadge =
    settings?.showLinkPreviewBadge ?? storedExt?.settings.showLinkPreviewBadge ?? false;
  const hideFooterBadge =
    settings?.hideFooterBadge ?? storedExt?.settings.hideFooterBadge ?? false;
  const sensitiveWarning =
    settings?.sensitiveWarning ?? storedExt?.settings.sensitiveWarning ?? false;

  const activeShopItems = (shopItems ?? storedExt?.shopItems ?? []).filter(
    (item) => item.isActive
  );
  const activeSuggestions = (suggestions ?? storedExt?.suggestions ?? []).filter(
    (item) => item.isActive
  );
  const publishedBroadcasts = (broadcasts ?? storedExt?.broadcasts ?? []).filter(
    (b) => b.status === "published"
  );
  const activeDiscounts = (discounts ?? storedExt?.discounts ?? []).filter(
    (d) => d.isActive
  );

  // Authoritative CEO tag (DB columns win when present, otherwise extended local tag)
  const effectiveCeoTag: CeoTagMeta = ceoTag ?? {
    enabled: Boolean(profile.ceo_tag_enabled ?? storedExt?.ceoTag.enabled),
    title: profile.ceo_title || storedExt?.ceoTag.title || "CEO",
    relation: profile.ceo_relation || storedExt?.ceoTag.relation || "of",
    company: profile.ceo_company || storedExt?.ceoTag.company || "",
    verificationRequested: Boolean(
      profile.verification_requested ?? storedExt?.ceoTag.verificationRequested
    ),
    verificationNote:
      profile.verification_note || storedExt?.ceoTag.verificationNote || "",
  };
  const showCeoTag =
    effectiveCeoTag.enabled && effectiveCeoTag.company.trim().length > 0;
  // Strictly database-driven verification check
  const isVerified = profile.verified === true;

  const baseTheme = getTheme(profile.theme);
  const theme = {
    ...baseTheme,
    pageBg: effectiveOverrides.pageBg || baseTheme.pageBg,
    textPrimary: effectiveOverrides.textPrimary || baseTheme.textPrimary,
    accentSwatch: effectiveOverrides.accentSwatch || baseTheme.accentSwatch,
    iconText: effectiveOverrides.accentSwatch || baseTheme.iconText,
    cardBg: effectiveOverrides.cardBg || baseTheme.cardBg,
  };

  const hasCustomBg = Boolean(effectiveBg.imageUrl);
  const resolvedCardBg = hasCustomBg
    ? theme.cardBg.startsWith("#")
      ? withAlpha(theme.cardBg, effectiveBg.cardOpacity)
      : theme.cardBg
    : theme.cardBg;

  const pageOverlayRgb = hexToRgb(theme.pageBg) ?? [247, 244, 238];
  const overlayColor = `rgba(${pageOverlayRgb[0]}, ${pageOverlayRgb[1]}, ${pageOverlayRgb[2]}, ${effectiveBg.overlayOpacity})`;

  const radius = getButtonRadius(profile.button_style);
  const isOffsetShadow = profile.button_style === "shadow";
  const visibleLinks = links.filter((l) => l.is_active);
  const displayName = profile.display_name.trim() || `@${profile.username}`;
  const initials = getInitials(displayName, profile.username);

  const animClass =
    animation === "slide-rtl"
      ? "ll-anim-slide-rtl"
      : animation === "fade-up"
        ? "ll-anim-fade-up"
        : animation === "pop-in"
          ? "ll-anim-pop-in"
          : "";

  const hasMultipleSections =
    activeShopItems.length > 0 || activeSuggestions.length > 0;

  const handleTrackClick = (link: LinkItem) => {
    if (preview) return;
    try {
      const endpoint = `/api/links/${encodeURIComponent(link.id)}/click`;
      const payload = JSON.stringify({
        referrer: typeof document !== "undefined" ? document.referrer : "",
      });
      if (typeof navigator !== "undefined" && navigator.sendBeacon) {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon(endpoint, blob);
      } else {
        void fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        });
      }
    } catch {
      // Never block outbound navigation if analytics fails.
    }
  };

  const appliedDiscount = selectedProduct
    ? activeDiscounts.find(
        (d) => d.code.toLowerCase() === couponInput.trim().toLowerCase()
      )
    : undefined;
  const computedTotal = selectedProduct
    ? Math.max(
        0,
        appliedDiscount
          ? appliedDiscount.type === "percent"
            ? selectedProduct.price * (1 - appliedDiscount.value / 100)
            : selectedProduct.price - appliedDiscount.value
          : selectedProduct.price
      )
    : 0;

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !buyerName.trim() || !buyerEmail.trim()) return;

    const order: ShopOrder = {
      id: generateId("ord"),
      itemId: selectedProduct.id,
      itemTitle: selectedProduct.title,
      buyerName: buyerName.trim(),
      buyerEmail: buyerEmail.trim(),
      amount: Number(computedTotal.toFixed(2)),
      currency: selectedProduct.currency,
      note: [
        appliedDiscount ? `Coupon: ${appliedDiscount.code}` : "",
        buyerNote.trim(),
      ]
        .filter(Boolean)
        .join(" · "),
      createdAt: new Date().toISOString(),
    };

    if (onOrderCreated) {
      onOrderCreated(order);
    } else if (typeof window !== "undefined") {
      const current = loadExtendedData(profile.username, profile);
      const updated = {
        ...current,
        orders: [order, ...current.orders],
        shopItems: current.shopItems.map((it) =>
          it.id === selectedProduct.id
            ? { ...it, salesCount: it.salesCount + 1 }
            : it
        ),
        discounts: appliedDiscount
          ? current.discounts.map((d) =>
              d.id === appliedDiscount.id
                ? { ...d, usedCount: d.usedCount + 1 }
                : d
            )
          : current.discounts,
      };
      saveExtendedData(profile.username, updated);
      setStoredExt(updated);
    }

    setOrderDone(true);
    setBuyerName("");
    setBuyerEmail("");
    setBuyerNote("");
    setCouponInput("");
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgName.trim() || !msgEmail.trim() || !msgBody.trim()) return;
    const message: CreatorMessage = {
      id: generateId("msg"),
      senderName: msgName.trim(),
      senderEmail: msgEmail.trim(),
      subject: `Message from ${msgName.trim()}`,
      body: msgBody.trim(),
      isRead: false,
      isSpotlight: false,
      createdAt: new Date().toISOString(),
    };
    if (onMessageSent) {
      onMessageSent(message);
    } else if (typeof window !== "undefined") {
      const current = loadExtendedData(profile.username, profile);
      const updated = { ...current, messages: [message, ...current.messages] };
      saveExtendedData(profile.username, updated);
      setStoredExt(updated);
    }
    setMsgSent(true);
    setMsgName("");
    setMsgEmail("");
    setMsgBody("");
  };

  const resolvedShareUrl =
    shareUrl ||
    (typeof window !== "undefined"
      ? `${window.location.origin}/${profile.username}`
      : `/${profile.username}`);

  if (sensitiveWarning && !preview && !warningAccepted) {
    return (
      <div
        className="flex min-h-screen items-center justify-center p-6 text-center"
        style={{ backgroundColor: theme.pageBg, color: theme.textPrimary }}
      >
        <div
          className="max-w-sm rounded-3xl border p-8 shadow-sm"
          style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
        >
          <AlertTriangle
            className="mx-auto h-7 w-7"
            style={{ color: theme.accentSwatch }}
          />
          <h1 className="mt-4 font-serif text-2xl font-semibold">Content notice</h1>
          <p className="mt-2 text-sm" style={{ color: theme.textSecondary }}>
            @{profile.username} marked this profile with a viewer discretion notice.
          </p>
          <button
            type="button"
            onClick={() => setWarningAccepted(true)}
            className="mt-6 rounded-full px-6 py-2.5 text-sm font-medium text-white"
            style={{ backgroundColor: theme.accentSwatch }}
          >
            Continue to profile
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      dir={direction}
      className={
        preview
          ? "relative flex min-h-full w-full flex-col justify-between overflow-hidden px-5 py-8 transition-colors duration-300"
          : "relative flex min-h-screen w-full flex-col justify-between overflow-hidden px-4 py-10 transition-colors duration-300 sm:px-6 sm:py-14"
      }
      style={{
        backgroundColor: theme.pageBg,
        backgroundImage: effectiveOverrides.pageBg ? undefined : theme.pageBgStyle,
        color: theme.textPrimary,
      }}
    >
      {/* Blended uploaded background image layer */}
      {hasCustomBg && effectiveBg.imageUrl && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-300"
            style={{
              backgroundImage: `url("${effectiveBg.imageUrl}")`,
              filter: effectiveBg.blur > 0 ? `blur(${effectiveBg.blur}px)` : undefined,
              transform: effectiveBg.blur > 0 ? "scale(1.06)" : undefined,
              mixBlendMode: effectiveBg.blendMode,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ backgroundColor: overlayColor }}
          />
        </>
      )}

      <div
        key={`${animationKey}-${animation}-${direction}`}
        className={
          preview
            ? "relative z-10 mx-auto w-full"
            : "relative z-10 mx-auto w-full max-w-[560px]"
        }
      >
        {/* Top bar: message & share */}
        <div className="mb-4 flex items-center justify-end gap-2">
          {!preview && (
            <button
              type="button"
              onClick={() => {
                setMsgSent(false);
                setMsgOpen(true);
              }}
              aria-label={`Message ${displayName}`}
              title={`Message ${displayName}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-sm transition-transform hover:scale-105 active:scale-95"
              style={{
                backgroundColor: theme.badgeBg,
                borderColor: theme.cardBorder,
                color: theme.textPrimary,
              }}
            >
              <Send className="h-4 w-4" />
            </button>
          )}
          {!preview ? (
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              aria-label="Share profile"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-sm transition-transform hover:scale-105 active:scale-95"
              style={{
                backgroundColor: theme.badgeBg,
                borderColor: theme.cardBorder,
                color: theme.textPrimary,
              }}
            >
              <Share2 className="h-4 w-4" />
            </button>
          ) : (
            <div
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm"
              style={{
                backgroundColor: theme.badgeBg,
                borderColor: theme.cardBorder,
                color: theme.textSecondary,
              }}
            >
              <Share2 className="h-3.5 w-3.5" />
            </div>
          )}
        </div>

        {/* Profile Header */}
        <header
          className={`flex flex-col items-center text-center ${animClass}`}
          style={animClass ? { animationDelay: "0ms" } : undefined}
        >
          <div
            className="relative mb-4 overflow-hidden rounded-full border-2 shadow-sm transition-all"
            style={{
              width: preview ? 80 : 96,
              height: preview ? 80 : 96,
              borderColor: theme.cardBorder,
              backgroundColor: theme.iconBg,
              color: theme.iconText,
            }}
          >
            {profile.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatar_url}
                alt={displayName}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-serif text-2xl font-semibold">
                {initials}
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-1.5">
            <h1
              className={
                preview
                  ? "font-serif text-xl font-semibold tracking-tight"
                  : "font-serif text-2xl font-semibold tracking-tight sm:text-[28px]"
              }
              style={{ color: theme.textPrimary }}
            >
              {displayName}
            </h1>
            {isVerified && (
              <span
                title="Verified profile"
                aria-label="Verified profile"
                className="inline-flex items-center"
              >
                <BadgeCheck
                  className="h-5 w-5 shrink-0"
                  style={{ color: "#1D9BF0" }}
                />
              </span>
            )}
          </div>

          <p
            className="mt-1 font-mono text-xs tracking-tight"
            style={{ color: theme.textSecondary }}
          >
            @{profile.username}
          </p>

          {showCeoTag && (
            <div
              className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-xs"
              style={{
                backgroundColor: isVerified ? "#EFF8FF" : theme.badgeBg,
                borderColor: isVerified ? "#B6DDFB" : theme.cardBorder,
                color: isVerified ? "#0F4C75" : theme.textPrimary,
              }}
            >
              <Building2 className="h-3.5 w-3.5 shrink-0" />
              <span>
                {effectiveCeoTag.title.trim() || "CEO"} {effectiveCeoTag.relation}{" "}
                {effectiveCeoTag.company.trim()}
              </span>
              {isVerified && (
                <BadgeCheck
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: "#1D9BF0" }}
                  aria-label="Verified CEO"
                />
              )}
            </div>
          )}

          {profile.location?.trim() && (
            <span
              className="mt-2.5 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium backdrop-blur-xs"
              style={{
                backgroundColor: theme.pillBg,
                color: theme.pillText,
              }}
            >
              <MapPin className="h-3 w-3" />
              {profile.location.trim()}
            </span>
          )}

          {profile.bio?.trim() && (
            <p
              className={
                preview
                  ? "mt-3 max-w-[260px] text-[13px] leading-relaxed whitespace-pre-line"
                  : "mt-4 max-w-[440px] text-sm leading-relaxed whitespace-pre-line sm:text-[15px]"
              }
              style={{ color: theme.textSecondary }}
            >
              {profile.bio.trim()}
            </p>
          )}

          {/* Social links bar */}
          {socials.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              {socials.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target={social.url.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  onClick={preview ? (e) => e.preventDefault() : undefined}
                  aria-label={social.platform}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-sm transition-transform hover:-translate-y-0.5 hover:scale-105"
                  style={{
                    backgroundColor: hasCustomBg
                      ? withAlpha(
                          theme.socialBg.startsWith("#") ? theme.socialBg : "#FFFFFF",
                          Math.min(1, effectiveBg.cardOpacity + 0.05)
                        )
                      : theme.socialBg,
                    borderColor: theme.cardBorder,
                    color: theme.socialText,
                  }}
                >
                  <SocialIcon platform={social.platform} className="h-4 w-4" />
                </a>
              ))}
            </div>
          )}
        </header>

        {/* Latest published creator broadcast */}
        {publishedBroadcasts.length > 0 && (
          <div
            className="mt-5 rounded-2xl border p-3.5 text-left backdrop-blur-sm"
            style={{
              backgroundColor: resolvedCardBg,
              borderColor: theme.cardBorder,
              color: theme.textPrimary,
            }}
          >
            <div className="flex items-start gap-2.5">
              <span
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: "#E9C0E9", color: "#1E2330" }}
              >
                <Megaphone className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold">
                  {publishedBroadcasts[0].title}
                </div>
                <p
                  className="mt-0.5 text-[11px] leading-relaxed"
                  style={{ color: theme.cardSubtext }}
                >
                  {publishedBroadcasts[0].body}
                </p>
                {publishedBroadcasts[0].ctaUrl && (
                  <a
                    href={publishedBroadcasts[0].ctaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={preview ? (e) => e.preventDefault() : undefined}
                    className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold underline underline-offset-2"
                    style={{ color: theme.accentSwatch }}
                  >
                    {publishedBroadcasts[0].ctaLabel || "Learn more"}
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Optional section switcher when creator has Shop or App Suggestions */}
        {hasMultipleSections && (
          <div className="mt-6 flex justify-center">
            <div
              className="inline-flex items-center gap-1 rounded-full border p-1 backdrop-blur-sm"
              style={{
                backgroundColor: theme.badgeBg,
                borderColor: theme.cardBorder,
              }}
            >
              <button
                type="button"
                onClick={() => setActiveSection("links")}
                className="rounded-full px-3.5 py-1 text-xs font-medium transition-colors"
                style={{
                  backgroundColor:
                    activeSection === "links" ? theme.accentSwatch : "transparent",
                  color: activeSection === "links" ? "#FFFFFF" : theme.textSecondary,
                }}
              >
                Links
              </button>
              {activeShopItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveSection("shop")}
                  className="inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor:
                      activeSection === "shop" ? theme.accentSwatch : "transparent",
                    color: activeSection === "shop" ? "#FFFFFF" : theme.textSecondary,
                  }}
                >
                  <ShoppingBag className="h-3 w-3" />
                  Shop
                </button>
              )}
              {activeSuggestions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveSection("apps")}
                  className="inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor:
                      activeSection === "apps" ? theme.accentSwatch : "transparent",
                    color: activeSection === "apps" ? "#FFFFFF" : theme.textSecondary,
                  }}
                >
                  <Sparkles className="h-3 w-3" />
                  Apps
                </button>
              )}
            </div>
          </div>
        )}

        {/* LINKS SECTION */}
        {activeSection === "links" && (
          <section
            className={preview ? "mt-6 space-y-2.5" : "mt-8 space-y-3.5"}
            aria-label="Links"
          >
            {visibleLinks.length === 0 ? (
              <div
                className={`border border-dashed px-6 py-8 text-center text-sm backdrop-blur-sm ${animClass}`}
                style={{
                  borderRadius: radius,
                  borderColor: theme.cardBorder,
                  color: theme.textSecondary,
                  backgroundColor: theme.badgeBg,
                }}
              >
                {preview
                  ? "Your active links will appear here."
                  : "No links published yet."}
              </div>
            ) : (
              visibleLinks.map((link, index) => (
                <div
                  key={link.id}
                  className={`group relative flex items-center justify-between gap-2 border backdrop-blur-sm transition-all duration-200 ${animClass} ${
                    preview ? "px-3.5 py-3" : "px-4 py-3.5 sm:px-5 sm:py-4"
                  } ${
                    isOffsetShadow
                      ? "hover:-translate-x-0.5 hover:-translate-y-0.5"
                      : "hover:-translate-y-0.5 hover:shadow-md"
                  }`}
                  style={{
                    animationDelay: animClass ? `${80 + index * 65}ms` : undefined,
                    borderRadius: radius,
                    backgroundColor: resolvedCardBg,
                    borderColor: isOffsetShadow
                      ? theme.shadowColor
                      : theme.cardBorder,
                    borderWidth: isOffsetShadow ? "1.5px" : "1px",
                    boxShadow: isOffsetShadow
                      ? `3px 3px 0px ${theme.shadowColor}`
                      : "0 1px 2px rgba(0,0,0,0.03)",
                    color: theme.textPrimary,
                  }}
                >
                  <a
                    href={link.url}
                    target={link.url.startsWith("mailto:") ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      if (preview) {
                        e.preventDefault();
                        return;
                      }
                      handleTrackClick(link);
                    }}
                    className="flex min-w-0 flex-1 items-center gap-3.5"
                  >
                    <div
                      className={`flex shrink-0 items-center justify-center transition-transform group-hover:scale-105 ${
                        preview ? "h-9 w-9" : "h-10 w-10"
                      }`}
                      style={{
                        borderRadius:
                          profile.button_style === "pill" ? "9999px" : "10px",
                        backgroundColor: theme.iconBg,
                        color: theme.iconText,
                      }}
                    >
                      <LinkIcon
                        name={link.icon}
                        className={preview ? "h-4 w-4" : "h-[18px] w-[18px]"}
                      />
                    </div>
                    <div
                      className={`min-w-0 flex-1 ${
                        direction === "rtl" ? "text-right" : "text-left"
                      }`}
                    >
                      <div
                        className={`truncate font-medium ${
                          preview ? "text-[13px]" : "text-[15px]"
                        }`}
                      >
                        {link.title}
                      </div>
                      {link.description?.trim() && (
                        <div
                          className={`truncate ${
                            preview ? "text-[11px]" : "text-xs"
                          }`}
                          style={{ color: theme.cardSubtext }}
                        >
                          {link.description.trim()}
                        </div>
                      )}
                    </div>
                  </a>

                  <div className="flex shrink-0 items-center gap-1">
                    {showLinkPreviewBadge && (
                      <button
                        type="button"
                        onClick={() => setPreviewingLink(link)}
                        aria-label={`Preview ${link.title}`}
                        title="Preview link"
                        className="rounded-full p-1.5 opacity-60 transition-opacity hover:bg-black/5 hover:opacity-100"
                        style={{ color: theme.cardSubtext }}
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <a
                      href={link.url}
                      target={link.url.startsWith("mailto:") ? undefined : "_blank"}
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        if (preview) {
                          e.preventDefault();
                          return;
                        }
                        handleTrackClick(link);
                      }}
                      aria-label={`Open ${link.title}`}
                      className="p-0.5"
                    >
                      <ArrowUpRight
                        className="h-4 w-4 opacity-50 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                        style={{ color: theme.cardSubtext }}
                      />
                    </a>
                  </div>
                </div>
              ))
            )}
          </section>
        )}

        {/* SHOP SECTION */}
        {activeSection === "shop" && (
          <section
            className={preview ? "mt-6 grid gap-2.5" : "mt-8 grid gap-3.5 sm:grid-cols-2"}
            aria-label="Shop"
          >
            {activeShopItems.map((item, idx) => (
              <div
                key={item.id}
                className={`overflow-hidden border backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${animClass}`}
                style={{
                  animationDelay: animClass ? `${60 + idx * 65}ms` : undefined,
                  borderRadius: radius,
                  backgroundColor: resolvedCardBg,
                  borderColor: theme.cardBorder,
                  color: theme.textPrimary,
                }}
              >
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-32 w-full object-cover"
                  />
                ) : (
                  <div
                    className="flex h-24 w-full items-center justify-center"
                    style={{ backgroundColor: theme.iconBg, color: theme.accentSwatch }}
                  >
                    <ShoppingBag className="h-7 w-7 opacity-70" />
                  </div>
                )}
                <div className={`p-3.5 ${direction === "rtl" ? "text-right" : "text-left"}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold">{item.title}</div>
                      <div className="text-[11px]" style={{ color: theme.cardSubtext }}>
                        {item.category}
                      </div>
                    </div>
                    <span
                      className="shrink-0 rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold"
                      style={{
                        backgroundColor: theme.pillBg,
                        color: theme.pillText,
                      }}
                    >
                      {formatMoney(item.price, item.currency)}
                    </span>
                  </div>
                  {item.description && (
                    <p
                      className="mt-1.5 line-clamp-2 text-xs leading-relaxed"
                      style={{ color: theme.cardSubtext }}
                    >
                      {item.description}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (item.checkoutUrl && !preview) {
                        window.open(item.checkoutUrl, "_blank", "noopener,noreferrer");
                        return;
                      }
                      setOrderDone(false);
                      setSelectedProduct(item);
                    }}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: theme.accentSwatch }}
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    {item.checkoutUrl ? "Buy now" : "Order on the go"}
                  </button>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* CREATOR APP SUGGESTIONS SECTION */}
        {activeSection === "apps" && (
          <section className={preview ? "mt-6 space-y-2.5" : "mt-8 space-y-3"} aria-label="App suggestions">
            {activeSuggestions.map((app, idx) => (
              <a
                key={app.id}
                href={app.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (preview) {
                    e.preventDefault();
                    return;
                  }
                  onSuggestionClick?.(app.id);
                }}
                className={`group flex items-center justify-between gap-3 border p-3.5 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${animClass}`}
                style={{
                  animationDelay: animClass ? `${60 + idx * 60}ms` : undefined,
                  borderRadius: radius,
                  backgroundColor: resolvedCardBg,
                  borderColor: theme.cardBorder,
                  color: theme.textPrimary,
                }}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center"
                    style={{
                      borderRadius: "10px",
                      backgroundColor: theme.iconBg,
                      color: theme.accentSwatch,
                    }}
                  >
                    <LinkIcon name={app.icon} className="h-4 w-4" />
                  </div>
                  <div className={`min-w-0 ${direction === "rtl" ? "text-right" : "text-left"}`}>
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold">{app.name}</span>
                      {app.tag && (
                        <span
                          className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium"
                          style={{
                            backgroundColor: theme.pillBg,
                            color: theme.pillText,
                          }}
                        >
                          {app.tag}
                        </span>
                      )}
                    </div>
                    <p
                      className="truncate text-xs"
                      style={{ color: theme.cardSubtext }}
                    >
                      {app.note || app.category}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 opacity-50 group-hover:opacity-100" />
              </a>
            ))}
          </section>
        )}
      </div>

      {/* Footer badge */}
      {!hideFooterBadge && (
        <footer className="relative z-10 mt-10 flex justify-center">
          {preview ? (
            <div
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium backdrop-blur-sm"
              style={{
                backgroundColor: theme.badgeBg,
                borderColor: theme.cardBorder,
                color: theme.badgeText,
              }}
            >
              <LinkleafLogo className="h-3.5 w-3.5" />
              <span>linkleaf</span>
            </div>
          ) : (
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium backdrop-blur-sm transition-transform hover:scale-105"
              style={{
                backgroundColor: theme.badgeBg,
                borderColor: theme.cardBorder,
                color: theme.badgeText,
              }}
            >
              <LinkleafLogo className="h-4 w-4" />
              <span>Create your Linkleaf</span>
            </Link>
          )}
        </footer>
      )}

      {!preview && (
        <ShareModal
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          url={resolvedShareUrl}
          username={profile.username}
          displayName={displayName}
        />
      )}

      {previewingLink && (
        <LinkPreviewModal
          open={Boolean(previewingLink)}
          onClose={() => setPreviewingLink(null)}
          url={previewingLink.url}
          title={previewingLink.title}
          description={previewingLink.description}
          icon={previewingLink.icon}
          themeId={profile.theme}
          buttonStyle={profile.button_style}
          themeOverrides={effectiveOverrides}
        />
      )}

      {/* Quick-buy order modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-[#E5DDD0] bg-[#FAF8F4] p-6 text-[#1D1B18] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-serif text-xl font-semibold">
                  {selectedProduct.title}
                </h3>
                <p className="mt-0.5 font-mono text-xs text-[#2F5D46]">
                  {formatMoney(selectedProduct.price, selectedProduct.currency)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="rounded-full p-1.5 text-[#6B6358] hover:bg-[#EAE4D8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {orderDone ? (
              <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center text-emerald-900">
                <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-700" />
                <div className="mt-2 text-sm font-semibold">Order request sent!</div>
                <p className="mt-1 text-xs text-emerald-800">
                  @{profile.username} received your order and will follow up by email.
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="mt-4 rounded-full bg-[#1D3C2E] px-4 py-1.5 text-xs font-medium text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitOrder} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2 text-sm focus:border-[#1D3C2E] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2 text-sm focus:border-[#1D3C2E] focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={buyerNote}
                  onChange={(e) => setBuyerNote(e.target.value)}
                  placeholder="Optional note or quantity"
                  className="w-full rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2 text-sm focus:border-[#1D3C2E] focus:outline-none"
                />
                {activeDiscounts.length > 0 && (
                  <div>
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Discount code (optional)"
                      className="w-full rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2 font-mono text-xs uppercase focus:border-[#1D3C2E] focus:outline-none"
                    />
                    {appliedDiscount && (
                      <p className="mt-1 text-[11px] font-medium text-emerald-700">
                        Applied {appliedDiscount.code} (
                        {appliedDiscount.type === "percent"
                          ? `${appliedDiscount.value}% off`
                          : `${formatMoney(appliedDiscount.value, selectedProduct.currency)} off`}
                        )
                      </p>
                    )}
                  </div>
                )}
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#1E2330] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#31384A]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Place order ({formatMoney(computedTotal, selectedProduct.currency)})
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Direct visitor message modal */}
      {msgOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setMsgOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-[#E5DDD0] bg-[#FAF8F4] p-6 text-[#1D1B18] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-serif text-xl font-semibold">
                  Message {displayName}
                </h3>
                <p className="mt-0.5 font-mono text-xs text-[#6B6358]">
                  @{profile.username}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMsgOpen(false)}
                className="rounded-full p-1.5 text-[#6B6358] hover:bg-[#EAE4D8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {msgSent ? (
              <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center text-emerald-900">
                <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-700" />
                <div className="mt-2 text-sm font-semibold">Message sent!</div>
                <p className="mt-1 text-xs text-emerald-800">
                  Delivered straight to @{profile.username}&apos;s inbox.
                </p>
                <button
                  type="button"
                  onClick={() => setMsgOpen(false)}
                  className="mt-4 rounded-full bg-[#1E2330] px-4 py-1.5 text-xs font-medium text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSendMessage} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  value={msgName}
                  onChange={(e) => setMsgName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2 text-sm focus:border-[#1E2330] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={msgEmail}
                  onChange={(e) => setMsgEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2 text-sm focus:border-[#1E2330] focus:outline-none"
                />
                <textarea
                  rows={3}
                  required
                  value={msgBody}
                  onChange={(e) => setMsgBody(e.target.value)}
                  placeholder="Write your message or inquiry…"
                  className="w-full rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2 text-sm focus:border-[#1E2330] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#1E2330] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#31384A]"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send message
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
