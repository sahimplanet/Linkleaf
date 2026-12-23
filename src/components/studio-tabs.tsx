"use client";

import React, { useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  KeyRound,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  BackgroundBlendMode,
  BackgroundSettings,
  ConnectorConfig,
  CreatorSuggestion,
  DiscountCode,
  DisplayAnimation,
  ExtendedProfileData,
  LinkItem,
  Profile,
  ProfileSettings,
  ShopItem,
  ShopOrder,
  SocialLink,
} from "@/lib/types";
import {
  ANIMATION_OPTIONS,
  BLEND_MODE_OPTIONS,
  LINK_ICON_OPTIONS,
} from "@/lib/themes";
import { ACCOUNT_DOCS_URL } from "@/lib/external-links";
import {
  formatMoney,
  generateId,
  readFileAsDataUrl,
} from "@/lib/extended-store";
import { isValidSafeUrl, normalizeUrl } from "@/lib/validation";
import { LinkIcon } from "./icons";

interface NotifyFn {
  (message: string, tone?: "ok" | "error"): void;
}

/* ---------------------------------------------------------
 * Reusable Background Upload & Blend Control
 * --------------------------------------------------------- */
export function BackgroundBlendControl({
  background,
  onChange,
  onUploadFile,
  notify,
}: {
  background: BackgroundSettings;
  onChange: (next: BackgroundSettings) => void;
  onUploadFile?: (file: File) => Promise<string | null>;
  notify: NotifyFn;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("Please select a PNG, JPG, WebP, or GIF image.", "error");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      notify("Background image must be 3 MB or smaller.", "error");
      return;
    }
    setUploading(true);
    try {
      let url: string | null = null;
      if (onUploadFile) {
        url = await onUploadFile(file);
      }
      if (!url) {
        url = await readFileAsDataUrl(file);
      }
      onChange({ ...background, imageUrl: url });
      notify("Profile background updated");
    } catch {
      notify("Could not load background image.", "error");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#1D1B18]">
            Profile background & blending
          </h2>
          <p className="mt-0.5 text-xs text-[#615A50]">
            Upload an image and blend it behind your info, links, shop, and cards.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleFile}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1D3C2E] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#27513E] disabled:opacity-60"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ImageIcon className="h-3.5 w-3.5" />
            )}
            {background.imageUrl ? "Change image" : "Upload background"}
          </button>
          {background.imageUrl && (
            <button
              type="button"
              onClick={() => {
                onChange({ ...background, imageUrl: null });
                notify("Background removed");
              }}
              className="rounded-full border border-[#DFD6C7] px-3 py-1.5 text-xs font-medium text-[#615A50] hover:bg-[#F5F1E9]"
            >
              Remove
            </button>
          )}
        </div>
      </div>

      {background.imageUrl && (
        <div className="mt-5 grid gap-5 md:grid-cols-[160px_1fr]">
          <div className="overflow-hidden rounded-2xl border border-[#E5DDD0] bg-[#FAF8F4]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={background.imageUrl}
              alt="Background preview"
              className="h-28 w-full object-cover md:h-full"
            />
          </div>

          <div className="space-y-4">
            <div>
              <span className="mb-1.5 block text-xs font-medium text-[#4B443B]">
                Blend mode
              </span>
              <div className="flex flex-wrap gap-1.5">
                {BLEND_MODE_OPTIONS.map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...background,
                        blendMode: mode.id as BackgroundBlendMode,
                      })
                    }
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      background.blendMode === mode.id
                        ? "bg-[#1D3C2E] text-white"
                        : "bg-[#F4EFE6] text-[#5B544B] hover:bg-[#E8E1D4]"
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block">
                <div className="mb-1 flex justify-between text-[11px] text-[#5C554B]">
                  <span>Tint overlay</span>
                  <span className="font-mono">
                    {Math.round(background.overlayOpacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={0.95}
                  step={0.05}
                  value={background.overlayOpacity}
                  onChange={(e) =>
                    onChange({
                      ...background,
                      overlayOpacity: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#1D3C2E]"
                />
              </label>

              <label className="block">
                <div className="mb-1 flex justify-between text-[11px] text-[#5C554B]">
                  <span>Soft blur</span>
                  <span className="font-mono">{background.blur}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={20}
                  step={1}
                  value={background.blur}
                  onChange={(e) =>
                    onChange({ ...background, blur: Number(e.target.value) })
                  }
                  className="w-full accent-[#1D3C2E]"
                />
              </label>

              <label className="block">
                <div className="mb-1 flex justify-between text-[11px] text-[#5C554B]">
                  <span>Card opacity</span>
                  <span className="font-mono">
                    {Math.round(background.cardOpacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={1}
                  step={0.05}
                  value={background.cardOpacity}
                  onChange={(e) =>
                    onChange({
                      ...background,
                      cardOpacity: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#1D3C2E]"
                />
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------
 * SHOP TAB
 * --------------------------------------------------------- */
export function ShopTab({
  items,
  orders,
  discounts,
  onChangeItems,
  onChangeDiscounts,
  notify,
}: {
  items: ShopItem[];
  orders: ShopOrder[];
  discounts: DiscountCode[];
  onChangeItems: (next: ShopItem[]) => void;
  onChangeDiscounts: (next: DiscountCode[]) => void;
  notify: NotifyFn;
}) {
  const [subTab, setSubTab] = useState<"products" | "orders" | "discounts">("products");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "hidden">("all");
  const [showAdd, setShowAdd] = useState(items.length === 0);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("19");
  const [currency, setCurrency] = useState<ShopItem["currency"]>("USD");
  const [category, setCategory] = useState("Digital Product");
  const [checkoutUrl, setCheckoutUrl] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const imgRef = useRef<HTMLInputElement | null>(null);

  // Discount creation
  const [dCode, setDCode] = useState("");
  const [dType, setDType] = useState<"percent" | "fixed">("percent");
  const [dValue, setDValue] = useState("15");

  const filteredItems = items.filter((item) => {
    const matchesQuery =
      !searchQuery.trim() ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" ? item.isActive : !item.isActive);
    return matchesQuery && matchesStatus;
  });

  const totalRevenue = orders.reduce((sum, o) => sum + o.amount, 0);
  const activeProducts = items.filter((i) => i.isActive).length;

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("Select an image file.", "error");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      notify("Product image must be 2 MB or smaller.", "error");
      return;
    }
    const url = await readFileAsDataUrl(file);
    setImageUrl(url);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      notify("Add a product name.", "error");
      return;
    }
    const numPrice = Math.max(0, Number(price) || 0);
    const cleanedUrl = checkoutUrl.trim() ? normalizeUrl(checkoutUrl) : "";
    if (cleanedUrl && !isValidSafeUrl(cleanedUrl)) {
      notify("Checkout URL must be a valid http(s) link.", "error");
      return;
    }
    const item: ShopItem = {
      id: generateId("prod"),
      title: title.trim(),
      description: description.trim(),
      price: numPrice,
      currency,
      category: category.trim() || "Digital",
      imageUrl,
      checkoutUrl: cleanedUrl,
      stock: null,
      isActive: true,
      salesCount: 0,
      clickCount: 0,
      createdAt: new Date().toISOString(),
    };
    onChangeItems([item, ...items]);
    setTitle("");
    setDescription("");
    setPrice("19");
    setCheckoutUrl("");
    setImageUrl(null);
    setShowAdd(false);
    notify("Product added to your shop");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-[#1E2330]">
            Earn & creator shop
          </h1>
          <p className="text-sm text-[#615A50]">
            Sell digital goods, bookings, or merch right from your Linkleaf.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSubTab("products");
            setShowAdd((v) => !v);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#1E2330] px-4 py-2 text-sm font-medium text-white hover:bg-[#31384A]"
        >
          {showAdd && subTab === "products" ? (
            <>
              <X className="h-4 w-4" />
              Cancel
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              Create product
            </>
          )}
        </button>
      </div>

      {/* Segmented pill switcher: Products | Orders | Discounts */}
      <div className="grid grid-cols-3 rounded-full bg-[#EAE9E4] p-1">
        {(["products", "orders", "discounts"] as const).map((tabId) => (
          <button
            key={tabId}
            type="button"
            onClick={() => setSubTab(tabId)}
            className={`rounded-full px-3 py-2 text-xs font-semibold capitalize transition-all ${
              subTab === tabId
                ? "bg-white text-[#1E2330] shadow-xs"
                : "text-[#5A5F6D] hover:text-[#1E2330]"
            }`}
          >
            {tabId}
          </button>
        ))}
      </div>

      {/* Compact shop metrics */}
      <div className="grid gap-3.5 sm:grid-cols-3">
        <div className="rounded-3xl border border-[#E5DDD0] bg-white p-5 shadow-xs">
          <div className="text-xs font-medium text-[#7A7165]">Shop revenue</div>
          <div className="mt-2 font-serif text-3xl font-semibold">
            {formatMoney(totalRevenue)}
          </div>
          <div className="mt-1 text-[11px] text-[#2F5D46]">
            {orders.length} order{orders.length === 1 ? "" : "s"} received
          </div>
        </div>
        <div className="rounded-3xl border border-[#E5DDD0] bg-white p-5 shadow-xs">
          <div className="text-xs font-medium text-[#7A7165]">Active listings</div>
          <div className="mt-2 font-serif text-3xl font-semibold">
            {activeProducts}
          </div>
          <div className="mt-1 text-[11px] text-[#7A7165]">
            of {items.length} product{items.length === 1 ? "" : "s"}
          </div>
        </div>
        <div className="rounded-3xl border border-[#E5DDD0] bg-white p-5 shadow-xs">
          <div className="text-xs font-medium text-[#7A7165]">Avg. order value</div>
          <div className="mt-2 font-serif text-3xl font-semibold">
            {orders.length > 0 ? formatMoney(totalRevenue / orders.length) : "$0"}
          </div>
          <div className="mt-1 text-[11px] text-[#7A7165]">On-the-go checkout</div>
        </div>
      </div>

      {subTab === "products" && (
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products…"
            className="min-w-[160px] flex-1 rounded-full border border-[#E5DDD0] bg-white px-4 py-2 text-xs focus:border-[#1E2330] focus:outline-none"
          />
          {(["all", "active", "hidden"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-full border px-3.5 py-2 text-xs font-medium capitalize ${
                statusFilter === status
                  ? "border-[#1E2330] bg-[#1E2330] text-white"
                  : "border-[#E5DDD0] bg-white text-[#5A5F6D]"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      )}

      {subTab === "products" && showAdd && (
        <form
          onSubmit={handleAdd}
          className="rounded-3xl border border-[#DFD6C7] bg-white p-6 shadow-xs"
        >
          <h2 className="text-sm font-semibold text-[#1D1B18]">New product</h2>
          <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#5C554B]">
                Product name
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Design System Kit"
                className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 text-sm focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-[1fr_92px] gap-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5C554B]">
                  Price
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 text-sm focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5C554B]">
                  Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) =>
                    setCurrency(e.target.value as ShopItem["currency"])
                  }
                  className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-2 py-2 text-sm focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="KES">KES</option>
                  <option value="NGN">NGN</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#5C554B]">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Digital Product, Coaching, Print..."
                className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 text-sm focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#5C554B]">
                Checkout URL <span className="text-[#948B7E]">(optional)</span>
              </label>
              <input
                type="text"
                value={checkoutUrl}
                onChange={(e) => setCheckoutUrl(e.target.value)}
                placeholder="Leave blank for built-in order request"
                className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 font-mono text-xs focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#5C554B]">
                Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What buyers get and how fast you deliver."
                className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 text-sm focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <input
                ref={imgRef}
                type="file"
                accept="image/*"
                onChange={handleImagePick}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => imgRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6C7] bg-[#FAF8F4] px-3.5 py-1.5 text-xs font-medium text-[#4B443B] hover:bg-[#EFEAE0]"
              >
                <Upload className="h-3.5 w-3.5" />
                {imageUrl ? "Change cover" : "Upload cover"}
              </button>
              {imageUrl && (
                <button
                  type="button"
                  onClick={() => setImageUrl(null)}
                  className="text-xs text-[#7A7165] hover:underline"
                >
                  Remove
                </button>
              )}
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1D3C2E] px-5 py-2 text-sm font-medium text-white hover:bg-[#27513E]"
            >
              <Plus className="h-4 w-4" />
              Publish product
            </button>
          </div>
        </form>
      )}

      {subTab === "products" && filteredItems.length > 0 && (
        <div className="grid gap-3.5 sm:grid-cols-2">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className={`overflow-hidden rounded-2xl border bg-white shadow-xs transition-opacity ${
                item.isActive ? "border-[#E5DDD0]" : "border-[#EAE4D8] opacity-65"
              }`}
            >
              {item.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-32 w-full object-cover"
                />
              ) : (
                <div className="flex h-20 items-center justify-center bg-[#F4EFE6] text-[#2F5D46]">
                  <ShoppingBag className="h-6 w-6 opacity-60" />
                </div>
              )}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold">{item.title}</h3>
                    <p className="text-[11px] text-[#7A7165]">
                      {item.category} · {item.salesCount} sale{item.salesCount === 1 ? "" : "s"}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#EEF4EE] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#1D3C2E]">
                    {formatMoney(item.price, item.currency)}
                  </span>
                </div>
                {item.description && (
                  <p className="mt-2 line-clamp-2 text-xs text-[#615A50]">
                    {item.description}
                  </p>
                )}
                <div className="mt-3 flex items-center justify-end gap-1 border-t border-[#EFEAE0] pt-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      onChangeItems(
                        items.map((it) =>
                          it.id === item.id ? { ...it, isActive: !it.isActive } : it
                        )
                      )
                    }
                    className="rounded-full p-2 text-[#615A50] hover:bg-[#EFEAE0]"
                    title={item.isActive ? "Hide product" : "Show product"}
                  >
                    {item.isActive ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeItems(items.filter((it) => it.id !== item.id));
                      notify("Product deleted");
                    }}
                    className="rounded-full p-2 text-[#8C6D68] hover:bg-red-50 hover:text-red-700"
                    title="Delete product"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === "orders" && (
        <div className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-xs">
          <h2 className="text-sm font-semibold text-[#1E2330]">
            Orders ({orders.length})
          </h2>
          {orders.length === 0 ? (
            <p className="mt-3 text-xs text-[#6B6358]">
              No orders yet. Orders placed from your Linkleaf shop appear here.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[#EFEAE0]">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-[#1E2330]">
                      {order.itemTitle} — {order.buyerName}
                    </div>
                    <div className="text-[#7A7165]">
                      {order.buyerEmail} · {order.createdAt.slice(0, 10)}
                      {order.note ? ` · ${order.note}` : ""}
                    </div>
                  </div>
                  <span className="font-mono font-semibold text-[#1D3C2E]">
                    {formatMoney(order.amount, order.currency)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === "discounts" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean = dCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
              if (!clean) {
                notify("Enter a discount code.", "error");
                return;
              }
              onChangeDiscounts([
                {
                  id: generateId("disc"),
                  code: clean,
                  type: dType,
                  value: Math.max(1, Number(dValue) || 10),
                  maxUses: null,
                  usedCount: 0,
                  isActive: true,
                  createdAt: new Date().toISOString(),
                },
                ...discounts,
              ]);
              setDCode("");
              notify(`Discount ${clean} created`);
            }}
            className="rounded-3xl border border-[#DFD6C7] bg-white p-5 shadow-xs"
          >
            <div className="grid gap-3 sm:grid-cols-[1.2fr_120px_100px_auto]">
              <input
                type="text"
                required
                value={dCode}
                onChange={(e) => setDCode(e.target.value.toUpperCase())}
                placeholder="CODE (e.g. LAUNCH20)"
                className="rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 font-mono text-xs uppercase focus:border-[#1E2330] focus:bg-white focus:outline-none"
              />
              <select
                value={dType}
                onChange={(e) => setDType(e.target.value as "percent" | "fixed")}
                className="rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-2.5 py-2 text-xs focus:border-[#1E2330] focus:bg-white focus:outline-none"
              >
                <option value="percent">% off</option>
                <option value="fixed">$ off</option>
              </select>
              <input
                type="number"
                min={1}
                value={dValue}
                onChange={(e) => setDValue(e.target.value)}
                className="rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-2 text-sm focus:border-[#1E2330] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-full bg-[#1E2330] px-4 py-2 text-xs font-semibold text-white hover:bg-[#31384A]"
              >
                Add code
              </button>
            </div>
          </form>

          {discounts.length > 0 && (
            <div className="space-y-2.5">
              {discounts.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-[#E5DDD0] bg-white p-4 shadow-xs text-xs"
                >
                  <div>
                    <span className="rounded-full bg-[#D2E823] px-2.5 py-0.5 font-mono font-semibold text-[#1E2330]">
                      {d.code}
                    </span>
                    <span className="ml-2 text-[#5A5F6D]">
                      {d.type === "percent" ? `${d.value}% off` : `$${d.value} off`} ·{" "}
                      {d.usedCount} used
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeDiscounts(discounts.filter((x) => x.id !== d.id))
                    }
                    className="rounded-full p-1.5 text-[#8C6D68] hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------
 * CREATOR APP SUGGESTIONS TAB
 * --------------------------------------------------------- */
export function SuggestionsTab({
  suggestions,
  onChange,
  notify,
}: {
  suggestions: CreatorSuggestion[];
  onChange: (next: CreatorSuggestion[]) => void;
  notify: NotifyFn;
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Productivity");
  const [url, setUrl] = useState("");
  const [note, setNote] = useState("");
  const [tag, setTag] = useState("Daily use");
  const [icon, setIcon] = useState("sparkles");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedUrl = normalizeUrl(url);
    if (!name.trim() || !isValidSafeUrl(cleanedUrl)) {
      notify("Enter an app name and valid URL.", "error");
      return;
    }
    const entry: CreatorSuggestion = {
      id: generateId("app"),
      name: name.trim(),
      category: category.trim() || "Tool",
      note: note.trim(),
      url: cleanedUrl,
      icon,
      tag: tag.trim(),
      isActive: true,
      clicks: 0,
      createdAt: new Date().toISOString(),
    };
    onChange([entry, ...suggestions]);
    setName("");
    setUrl("");
    setNote("");
    notify("App suggestion added");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold tracking-tight">
          Creator app suggestions
        </h1>
        <p className="text-sm text-[#615A50]">
          Curate the apps, tools, and software you recommend — shown under the Apps tab on your profile.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="rounded-3xl border border-[#DFD6C7] bg-white p-6 shadow-xs"
      >
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#5C554B]">
              App or tool name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Notion, Figma, Linear..."
              className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 text-sm focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#5C554B]">
              URL / Referral link
            </label>
            <input
              type="text"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 font-mono text-xs focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#5C554B]">
              Category
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 text-sm focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#5C554B]">
              Badge tag
            </label>
            <input
              type="text"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="Free, Daily use, Creator pick"
              className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 text-sm focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-[#5C554B]">
              Why you suggest it
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Short note for your audience"
              className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 text-sm focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {LINK_ICON_OPTIONS.slice(0, 8).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setIcon(opt.id)}
                title={opt.label}
                className={`rounded-lg border p-1.5 ${
                  icon === opt.id
                    ? "border-[#1D3C2E] bg-[#1D3C2E] text-white"
                    : "border-[#E5DDD0] bg-[#FAF8F4] text-[#5C554B]"
                }`}
              >
                <LinkIcon name={opt.id} className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1D3C2E] px-5 py-2 text-sm font-medium text-white hover:bg-[#27513E]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Add suggestion
          </button>
        </div>
      </form>

      {suggestions.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D8CFC0] bg-white/70 p-10 text-center text-sm text-[#615A50]">
          No app suggestions yet. Share the tools behind your workflow above.
        </div>
      ) : (
        <div className="space-y-3">
          {suggestions.map((app) => (
            <div
              key={app.id}
              className={`flex items-center justify-between gap-3 rounded-2xl border bg-white p-4 shadow-xs ${
                app.isActive ? "border-[#E5DDD0]" : "border-[#EAE4D8] opacity-65"
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0ECE2] text-[#2F5D46]">
                  <LinkIcon name={app.icon} className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate text-sm font-semibold text-[#1D1B18]">
                      {app.name}
                    </h3>
                    {app.tag && (
                      <span className="rounded-full bg-[#EEF4EE] px-2 py-0.5 text-[10px] font-medium text-[#1D3C2E]">
                        {app.tag}
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-[#615A50]">
                    {app.note || app.category}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <a
                  href={app.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full p-2 text-[#615A50] hover:bg-[#EFEAE0]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() =>
                    onChange(
                      suggestions.map((s) =>
                        s.id === app.id ? { ...s, isActive: !s.isActive } : s
                      )
                    )
                  }
                  className="rounded-full p-2 text-[#615A50] hover:bg-[#EFEAE0]"
                >
                  {app.isActive ? (
                    <Eye className="h-3.5 w-3.5" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChange(suggestions.filter((s) => s.id !== app.id));
                    notify("Suggestion removed");
                  }}
                  className="rounded-full p-2 text-[#8C6D68] hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------
 * CONNECTORS TAB
 * --------------------------------------------------------- */
export function ConnectorsTab({
  connectors,
  onChange,
  notify,
}: {
  connectors: ConnectorConfig[];
  onChange: (next: ConnectorConfig[]) => void;
  notify: NotifyFn;
}) {
  const [drafts, setDrafts] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const c of connectors) map[c.id] = c.value;
    return map;
  });

  const handleSave = (id: ConnectorConfig["id"]) => {
    const value = (drafts[id] ?? "").trim();
    const updated = connectors.map((c) =>
      c.id === id
        ? {
            ...c,
            value,
            enabled: Boolean(value),
            lastSyncedAt: value ? new Date().toISOString() : null,
          }
        : c
    );
    onChange(updated);
    notify(value ? "Connector saved" : "Connector cleared");
  };

  const handleToggle = (id: ConnectorConfig["id"]) => {
    const updated = connectors.map((c) =>
      c.id === id ? { ...c, enabled: !c.enabled } : c
    );
    onChange(updated);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold tracking-tight">
          Connectors
        </h1>
        <p className="text-sm text-[#615A50]">
          Connect external services, payment links, feeds, webhooks, and analytics.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {connectors.map((conn) => (
          <div
            key={conn.id}
            className="flex flex-col justify-between rounded-3xl border border-[#E5DDD0] bg-white p-5 shadow-xs"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#2F5D46]">
                    {conn.category}
                  </span>
                  <h2 className="mt-0.5 text-sm font-semibold text-[#1D1B18]">
                    {conn.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggle(conn.id)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    conn.enabled
                      ? "bg-[#1D3C2E] text-white"
                      : "bg-[#EFEAE0] text-[#6B6358]"
                  }`}
                >
                  {conn.enabled ? "Active" : "Off"}
                </button>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#615A50]">
                {conn.description}
              </p>
            </div>

            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={drafts[conn.id] ?? ""}
                  onChange={(e) =>
                    setDrafts((prev) => ({ ...prev, [conn.id]: e.target.value }))
                  }
                  placeholder={conn.placeholder}
                  className="min-w-0 flex-1 rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3 py-2 font-mono text-xs focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleSave(conn.id)}
                  className="shrink-0 rounded-full bg-[#1D3C2E] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#27513E]"
                >
                  Save
                </button>
              </div>
              {conn.lastSyncedAt && (
                <div className="inline-flex items-center gap-1 text-[10px] text-[#7A7165]">
                  <RefreshCw className="h-2.5 w-2.5" />
                  Updated {conn.lastSyncedAt.slice(0, 10)}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
 * SETTINGS TAB
 * --------------------------------------------------------- */
export function SettingsTab({
  settings,
  onChange,
  profile,
  links,
  socials,
  extData,
  onImportJson,
  onResetExtended,
  onReplayAnimation,
  notify,
}: {
  settings: ProfileSettings;
  onChange: (next: ProfileSettings) => void;
  profile: Profile;
  links: LinkItem[];
  socials: SocialLink[];
  extData: ExtendedProfileData;
  onImportJson: (raw: string) => void;
  onResetExtended: () => void;
  onReplayAnimation: () => void;
  notify: NotifyFn;
}) {
  const importRef = useRef<HTMLInputElement | null>(null);

  const handleExport = () => {
    const payload = JSON.stringify({ profile, links, socials, extended: extData }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `linkleaf-${profile.username}-data.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Exported profile data as JSON");
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    onImportJson(text);
    if (importRef.current) importRef.current.value = "";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold tracking-tight">
          Settings
        </h1>
        <p className="text-sm text-[#615A50]">
          Control direction, entrance animations, SEO, privacy, and portable profile data.
        </p>
      </div>

      {/* Direction & Animation */}
      <div className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#1D1B18]">
              Direction & display animations
            </h2>
            <p className="mt-0.5 text-xs text-[#615A50]">
              Set right-to-left (RTL) reading direction and choose how your profile animates in.
            </p>
          </div>
          <button
            type="button"
            onClick={onReplayAnimation}
            className="rounded-full border border-[#DFD6C7] bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium text-[#1D1B18] hover:bg-[#EFEAE0]"
          >
            Replay animation
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {(["ltr", "rtl"] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => onChange({ ...settings, direction: dir })}
              className={`rounded-full px-4 py-1.5 text-xs font-medium uppercase ${
                settings.direction === dir
                  ? "bg-[#1D3C2E] text-white"
                  : "bg-[#F4EFE6] text-[#5B544B] hover:bg-[#E8E1D4]"
              }`}
            >
              {dir === "rtl" ? "Right to Left (RTL)" : "Left to Right (LTR)"}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 md:grid-cols-4">
          {ANIMATION_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                onChange({
                  ...settings,
                  animation: opt.id as DisplayAnimation,
                });
                onReplayAnimation();
              }}
              className={`rounded-2xl border p-3 text-left transition-all ${
                settings.animation === opt.id
                  ? "border-[#1D3C2E] bg-[#F4F8F4] ring-2 ring-[#A7E08E]/60"
                  : "border-[#E5DDD0] bg-[#FAF8F4] hover:bg-white"
              }`}
            >
              <div className="text-xs font-semibold text-[#1D1B18]">{opt.label}</div>
              <div className="mt-0.5 text-[11px] text-[#7A7165]">{opt.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* SEO & Preferences */}
      <div className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-xs">
        <h2 className="text-sm font-semibold text-[#1D1B18]">SEO & display toggles</h2>
        <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#5C554B]">
              Meta title
            </label>
            <input
              type="text"
              value={settings.seoTitle}
              onChange={(e) => onChange({ ...settings, seoTitle: e.target.value })}
              placeholder={`${profile.display_name || profile.username} — Linkleaf`}
              className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 text-sm focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#5C554B]">
              Meta description
            </label>
            <input
              type="text"
              value={settings.seoDescription}
              onChange={(e) =>
                onChange({ ...settings, seoDescription: e.target.value })
              }
              placeholder="Summary shown when shared on social media"
              className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF8F4] px-3.5 py-2 text-sm focus:border-[#1D3C2E] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 divide-y divide-[#EFEAE0]">
          {(
            [
              {
                key: "showLinkPreviewBadge",
                title: "Link preview button on profile",
                desc: "Show a quick-preview eye icon on each public link card.",
              },
              {
                key: "hideFooterBadge",
                title: "Hide Linkleaf footer badge",
                desc: "Display a completely clean page without the bottom badge.",
              },
              {
                key: "sensitiveWarning",
                title: "Viewer discretion notice",
                desc: "Ask visitors to confirm before showing your profile.",
              },
              {
                key: "allowIndexing",
                title: "Allow search engine indexing",
                desc: "Let public search engines discover your page.",
              },
              {
                key: "trackAnalytics",
                title: "Privacy-friendly click analytics",
                desc: "Count aggregate clicks without cookies or trackers.",
              },
            ] as const
          ).map((toggle) => (
            <div key={toggle.key} className="flex items-center justify-between gap-4 py-3.5">
              <div>
                <div className="text-sm font-medium text-[#1D1B18]">{toggle.title}</div>
                <div className="text-xs text-[#7A7165]">{toggle.desc}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings[toggle.key]}
                onClick={() =>
                  onChange({ ...settings, [toggle.key]: !settings[toggle.key] })
                }
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                  settings[toggle.key] ? "bg-[#1D3C2E]" : "bg-[#D8CFC0]"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                    settings[toggle.key] ? "left-[22px]" : "left-0.5"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Data Portability */}
      <div className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-xs">
        <h2 className="text-sm font-semibold text-[#1D1B18]">Profile data</h2>
        <p className="mt-0.5 text-xs text-[#615A50]">
          Export, remix, or import your theme, links, shop, connectors, and settings as JSON.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1D3C2E] px-4 py-2 text-xs font-medium text-white hover:bg-[#27513E]"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
          <input
            ref={importRef}
            type="file"
            accept="application/json"
            onChange={handleImport}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6C7] bg-[#FAF8F4] px-4 py-2 text-xs font-medium text-[#1D1B18] hover:bg-[#EFEAE0]"
          >
            <Upload className="h-3.5 w-3.5" />
            Import JSON
          </button>
          <button
            type="button"
            onClick={onResetExtended}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6C7] bg-white px-4 py-2 text-xs font-medium text-[#615A50] hover:bg-[#EFEAE0]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset customizations
          </button>
        </div>
      </div>

      {/* Privacy Policy & Terms */}
      <div className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-xs">
        <h2 className="text-sm font-semibold text-[#1D1B18]">Privacy Policy & Terms</h2>
        <p className="mt-0.5 text-xs text-[#615A50]">
          Review Linkleaf&apos;s privacy policy, terms of service, and account documentation.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href={ACCOUNT_DOCS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6C7] bg-[#FAF8F4] px-4 py-2 text-xs font-medium text-[#1D1B18] hover:bg-[#EFEAE0]"
          >
            Privacy Policy
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href={ACCOUNT_DOCS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6C7] bg-[#FAF8F4] px-4 py-2 text-xs font-medium text-[#1D1B18] hover:bg-[#EFEAE0]"
          >
            Terms of Service
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
 * ACCOUNT TAB
 * --------------------------------------------------------- */
export function AccountTab({
  userEmail,
  username,
  supabaseConfigured,
  onSignOutLocal,
  onResetWorkspace,
  notify,
}: {
  userEmail: string;
  username: string;
  supabaseConfigured: boolean;
  onUpdatePassword?: (newPassword: string) => Promise<void>;
  onSignOutLocal?: () => void;
  onResetWorkspace?: () => void;
  notify: NotifyFn;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold tracking-tight">
          Account
        </h1>
        <p className="text-sm text-[#615A50]">
          Manage your sign-in credentials, username, policies, and session.
        </p>
      </div>

      <div className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[#7A7165]">Signed in as</div>
            <div className="mt-1 text-base font-semibold text-[#1D1B18]">
              {userEmail || `@${username}`}
            </div>
            <div className="mt-0.5 font-mono text-xs text-[#2F5D46]">
              @{username} · {supabaseConfigured ? "Supabase Auth" : "Local Studio Workspace"}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={ACCOUNT_DOCS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6C7] bg-[#FAF8F4] px-3.5 py-1.5 text-xs font-medium text-[#1D1B18] transition-colors hover:bg-[#EFEAE0]"
            >
              Change username
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4EE] px-3 py-1 text-xs font-medium text-[#1D3C2E]">
              <Check className="h-3.5 w-3.5" />
              Creator plan
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-[#2F5D46]" />
          <h2 className="text-sm font-semibold text-[#1D1B18]">
            Password & recovery
          </h2>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[#615A50]">
          To change your password or reset a forgotten password, continue to the
          Linkleaf account and documentation portal.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <a
            href={ACCOUNT_DOCS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1D3C2E] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#27513E]"
          >
            Change password
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href={ACCOUNT_DOCS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6C7] bg-[#FAF8F4] px-4 py-2 text-xs font-medium text-[#1D1B18] transition-colors hover:bg-[#EFEAE0]"
          >
            Forgot password
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-xs">
        <h2 className="text-sm font-semibold text-[#1D1B18]">
          Privacy Policy & Terms
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[#615A50]">
          View our privacy policy, terms of service, and help documentation.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <a
            href={ACCOUNT_DOCS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6C7] bg-[#FAF8F4] px-4 py-2 text-xs font-medium text-[#1D1B18] transition-colors hover:bg-[#EFEAE0]"
          >
            Privacy Policy
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href={ACCOUNT_DOCS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6C7] bg-[#FAF8F4] px-4 py-2 text-xs font-medium text-[#1D1B18] transition-colors hover:bg-[#EFEAE0]"
          >
            Terms of Service
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-xs">
        <h2 className="text-sm font-semibold text-[#1D1B18]">Session & reset</h2>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {supabaseConfigured ? (
            <form action="/auth/signout" method="POST">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6C7] bg-[#FAF8F4] px-4 py-2 text-xs font-medium text-[#1D1B18] hover:bg-[#EFEAE0]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={onSignOutLocal}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6C7] bg-[#FAF8F4] px-4 py-2 text-xs font-medium text-[#1D1B18] hover:bg-[#EFEAE0]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Back to home
            </button>
          )}
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-medium text-red-700 hover:bg-red-100"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            Clear workspace data
          </button>
        </div>

        {confirmDelete && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-900">
            <span>
              Clear all locally stored shop items, connectors, backgrounds, and settings?
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-full border border-red-200 bg-white px-3 py-1 font-medium text-red-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetWorkspace?.();
                  setConfirmDelete(false);
                  notify("Workspace data cleared");
                }}
                className="rounded-full bg-red-700 px-3 py-1 font-medium text-white"
              >
                Confirm reset
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
