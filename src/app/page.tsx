import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Building2,
  Mail,
  MessageSquare,
  Palette,
  QrCode,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { LinkleafLogo } from "@/components/icons";
import { LandingDemo } from "@/components/landing-demo";
import { FaqAccordion } from "@/components/faq-accordion";
import { ACCOUNT_DOCS_URL } from "@/lib/external-links";

export default async function HomePage() {
  let isSignedIn = false;
  try {
    const supabase = await createClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      isSignedIn = Boolean(user);
    }
  } catch {
    isSignedIn = false;
  }

  return (
    <div className="min-h-screen bg-[#F3F3F1] text-[#1E2330]">
      {/* Floating Pill Header */}
      <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between rounded-full border border-[#E5E5E0] bg-white/95 px-4 shadow-sm backdrop-blur-md sm:px-6">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <LinkleafLogo className="h-8 w-8" />
            <span className="font-serif text-xl font-semibold tracking-tight text-[#1E2330]">
              Linkleaf
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-2.5">
            {isSignedIn ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-[#1E2330] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#31384A]"
              >
                Open studio
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-full bg-[#F3F3F1] px-4 py-2 text-sm font-medium text-[#1E2330] transition-colors hover:bg-[#E5E5E0]"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1E2330] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#31384A]"
                >
                  Sign up free
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-12 pb-20 sm:px-6 lg:grid-cols-[1.12fr_0.88fr] lg:pt-16 lg:pb-24">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E9C0E9] px-3.5 py-1.5 text-xs font-semibold text-[#1E2330]">
              <Sparkles className="h-3.5 w-3.5" />
              Links, shop, CEO tags, QR codes & interactive analytics
            </div>

            <h1 className="mt-6 font-serif text-4xl leading-[1.06] font-semibold tracking-tight text-[#1E2330] sm:text-5xl lg:text-6xl">
              Everything you are. In one simple link.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4F5462] sm:text-lg">
              Build a personal Linkleaf page with blended backgrounds, CEO role
              tags, database-verified badges, a built-in creator shop, messaging,
              and remixable charts you can share anywhere.
            </p>

            {/* Claim handle form */}
            <form
              action="/signup"
              method="GET"
              className="mt-8 flex max-w-md flex-col gap-2.5 sm:flex-row"
            >
              <div className="flex flex-1 items-center rounded-full border border-[#D4D4CE] bg-white px-4 py-3 shadow-xs focus-within:border-[#1E2330]">
                <span className="font-mono text-sm text-[#6C717D]">
                  linkleaf/
                </span>
                <input
                  type="text"
                  name="handle"
                  placeholder="yourname"
                  aria-label="Choose your handle"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className="w-full bg-transparent font-mono text-sm text-[#1E2330] placeholder:text-[#A4A8B2] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#E9C0E9] px-6 py-3 text-sm font-semibold text-[#1E2330] shadow-xs transition-colors hover:bg-[#DFACE0]"
              >
                Claim your Linkleaf
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#5A5F6D]">
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-[#1D9BF0]" />
                Database-verified badges & CEO tags
              </span>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1 text-[#1E2330] underline underline-offset-4 hover:text-[#502274]"
              >
                Explore studio
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="flex justify-center lg:justify-end">
            <LandingDemo />
          </div>
        </section>

        {/* Deep Burgundy QR & Offline Traffic Band */}
        <section className="bg-[#780016] px-4 py-20 text-white sm:px-6 lg:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
            <div>
              <h2 className="font-serif text-3xl leading-[1.12] font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                Share your Linkleaf across every channel and bring offline
                traffic back with QR.
              </h2>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-[#F5D6DC]">
                Connect your audience from social bios, newsletters, video
                descriptions, and print. Download your custom QR code to turn
                every flyer, business card, or event slide into a visit.
              </p>
              <div className="mt-8">
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 rounded-full bg-[#E9C0E9] px-7 py-3.5 text-sm font-semibold text-[#1E2330] transition-colors hover:bg-[#DFACE0]"
                >
                  Get started for free
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Original stacked channel fan art (pure Linkleaf branding) */}
            <div className="relative mx-auto flex h-[310px] w-full max-w-[380px] items-center justify-center">
              <div className="absolute right-4 top-2 h-48 w-44 rounded-3xl bg-[#FF3D81] p-4 shadow-xl rotate-6">
                <div className="flex justify-end">
                  <Sparkles className="h-5 w-5 text-white" />
                </div>
                <div className="mt-16 rounded-full bg-white/25 px-3 py-1 text-xs font-semibold text-white">
                  Broadcasts
                </div>
              </div>
              <div className="absolute right-10 top-8 h-48 w-44 rounded-3xl bg-[#4D5258] p-4 shadow-xl rotate-3">
                <div className="flex justify-end">
                  <QrCode className="h-5 w-5 text-white" />
                </div>
                <div className="mt-16 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white">
                  QR Share
                </div>
              </div>
              <div className="absolute right-16 top-14 h-48 w-44 rounded-3xl bg-[#FF3B2F] p-4 shadow-xl">
                <div className="flex justify-end">
                  <ShoppingBag className="h-5 w-5 text-white" />
                </div>
                <div className="mt-16 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white">
                  Creator Shop
                </div>
              </div>
              <div className="absolute left-12 top-20 h-48 w-44 rounded-3xl bg-[#1E6BFF] p-4 shadow-xl -rotate-3">
                <div className="flex justify-end">
                  <BarChart3 className="h-5 w-5 text-white" />
                </div>
                <div className="mt-16 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white">
                  Live Charts
                </div>
              </div>
              <div className="relative z-10 -translate-x-10 translate-y-8 h-52 w-48 rounded-3xl bg-[#C222F6] p-5 shadow-2xl -rotate-6">
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#D2E823] text-[#1E2330] font-serif font-bold">
                    LL
                  </div>
                  <BadgeCheck className="h-5 w-5 text-white" />
                </div>
                <div className="mt-3 space-y-1.5">
                  <div className="h-2.5 w-24 rounded-full bg-white/40" />
                  <div className="h-2.5 w-16 rounded-full bg-white/30" />
                </div>
                <div className="mt-8 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#1E2330] shadow-sm">
                  <LinkleafLogo className="h-3.5 w-3.5" />
                  linkleaf/you
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Three Colorful Feature Bento Cards (matching screenshot palette) */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="grid gap-5 md:grid-cols-3">
            {/* Lilac card */}
            <div className="flex flex-col justify-between rounded-3xl bg-[#E9C0E9] p-7 text-[#1E2330]">
              <div className="flex items-center gap-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 text-[#502274]">
                  <Palette className="h-5 w-5" />
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1E2330] text-[#E9C0E9]">
                  <Building2 className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-10">
                <h3 className="font-serif text-2xl font-semibold tracking-tight">
                  Share every type of content in limitless ways
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#3E3245]">
                  Upload blended backgrounds, customize themes, add link previews,
                  and showcase CEO tags with RTL entrance animations.
                </p>
              </div>
            </div>

            {/* Electric Lime card */}
            <div className="flex flex-col justify-between rounded-3xl bg-[#D2E823] p-7 text-[#1E2330]">
              <div className="flex items-center gap-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#780016] text-[#D2E823]">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/85 text-[#1E2330]">
                  <BarChart3 className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-10">
                <h3 className="font-serif text-2xl font-semibold tracking-tight">
                  Sell products, collect payments and make monetization simple
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#3A4010]">
                  Launch your creator shop with discount codes, order tracking,
                  and interactive revenue charts built to remix and share.
                </p>
              </div>
            </div>

            {/* Royal Cobalt Blue card */}
            <div className="flex flex-col justify-between rounded-3xl bg-[#061492] p-7 text-white">
              <div className="flex items-center gap-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-[#D2E823]">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D2E823] text-[#061492]">
                  <Mail className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-10">
                <h3 className="font-serif text-2xl font-semibold tracking-tight">
                  Grow, own and engage your audience across all of your channels
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#D7DCFF]">
                  Manage visitor messages, broadcasts, contacts, scheduled social
                  posts, and connectors inside one focused studio.
                </p>
              </div>
            </div>
          </div>

          {/* Fast, friendly & powerful callout */}
          <div className="mt-16 text-center">
            <h2 className="mx-auto max-w-xl font-serif text-3xl font-semibold tracking-tight text-[#1E2330] sm:text-4xl">
              The fast, friendly and powerful link in bio tool.
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-[#5A5F6D]">
              Designed for creators, founders, and CEOs who want total control
              over their brand, storefront, and analytics.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-[#E9C0E9] px-6 py-3 text-sm font-semibold text-[#1E2330] transition-colors hover:bg-[#DFACE0]"
              >
                Open studio
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-[#1E2330] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#31384A]"
              >
                Get started for free
              </Link>
            </div>
          </div>
        </section>

        {/* Deep Burgundy FAQ Accordion */}
        <section className="bg-[#780016] px-4 py-20 text-white sm:px-6">
          <div className="mx-auto max-w-4xl">
            <h2 className="text-center font-serif text-3xl font-semibold tracking-tight sm:text-5xl">
              Questions?
              <br />
              Answered
            </h2>
            <FaqAccordion />
          </div>
        </section>

        {/* Royal Purple CTA Band & White Footer Card */}
        <section className="bg-[#502274] px-4 pt-20 pb-12 sm:px-6">
          <div className="mx-auto max-w-5xl text-center text-white">
            <h2 className="mx-auto max-w-2xl font-serif text-3xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
              Jumpstart your corner of the internet today
            </h2>

            <form
              action="/signup"
              method="GET"
              className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
            >
              <div className="flex flex-1 items-center rounded-2xl bg-white px-4 py-3.5 text-[#1E2330] shadow-sm">
                <span className="font-mono text-sm text-[#6C717D]">
                  linkleaf/
                </span>
                <input
                  type="text"
                  name="handle"
                  placeholder="yourname"
                  aria-label="Claim your Linkleaf handle"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className="w-full bg-transparent font-mono text-sm text-[#1E2330] placeholder:text-[#A4A8B2] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="shrink-0 rounded-full bg-[#D2E823] px-6 py-3.5 text-sm font-semibold text-[#1E2330] transition-colors hover:bg-[#C6DB1B]"
              >
                Claim your Linkleaf
              </button>
            </form>
          </div>

          {/* Crisp White Footer Card */}
          <footer className="mx-auto mt-16 max-w-5xl rounded-3xl bg-white p-8 text-[#1E2330] shadow-lg sm:p-10">
            <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#1E2330]">
                  Product
                </div>
                <ul className="mt-3 space-y-2 text-sm text-[#5A5F6D]">
                  <li>
                    <Link href="/dashboard" className="hover:text-[#1E2330]">
                      Link in bio studio
                    </Link>
                  </li>
                  <li>
                    <Link href="/dashboard" className="hover:text-[#1E2330]">
                      Creator shop & discounts
                    </Link>
                  </li>
                  <li>
                    <Link href="/dashboard" className="hover:text-[#1E2330]">
                      Theme visualizer
                    </Link>
                  </li>
                  <li>
                    <Link href="/dashboard" className="hover:text-[#1E2330]">
                      Remixable analytics
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#1E2330]">
                  Creator Tools
                </div>
                <ul className="mt-3 space-y-2 text-sm text-[#5A5F6D]">
                  <li>
                    <Link href="/dashboard" className="hover:text-[#1E2330]">
                      CEO tags & verification
                    </Link>
                  </li>
                  <li>
                    <Link href="/dashboard" className="hover:text-[#1E2330]">
                      Messages & broadcasts
                    </Link>
                  </li>
                  <li>
                    <Link href="/dashboard" className="hover:text-[#1E2330]">
                      Audience manager
                    </Link>
                  </li>
                  <li>
                    <Link href="/dashboard" className="hover:text-[#1E2330]">
                      Social planner
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#1E2330]">
                  Account
                </div>
                <ul className="mt-3 space-y-2 text-sm text-[#5A5F6D]">
                  <li>
                    <Link href="/login" className="hover:text-[#1E2330]">
                      Log in
                    </Link>
                  </li>
                  <li>
                    <Link href="/signup" className="hover:text-[#1E2330]">
                      Sign up free
                    </Link>
                  </li>
                  <li>
                    <Link href="/dashboard" className="hover:text-[#1E2330]">
                      Connectors
                    </Link>
                  </li>
                  <li>
                    <a
                      href={ACCOUNT_DOCS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#1E2330]"
                    >
                      Forgot password
                    </a>
                  </li>
                  <li>
                    <a
                      href={ACCOUNT_DOCS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#1E2330]"
                    >
                      Privacy Policy
                    </a>
                  </li>
                  <li>
                    <a
                      href={ACCOUNT_DOCS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#1E2330]"
                    >
                      Terms of Service
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <div className="inline-flex items-center gap-2">
                  <LinkleafLogo className="h-7 w-7" />
                  <span className="font-serif text-lg font-semibold">
                    Linkleaf
                  </span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#6C717D]">
                  One calm, customizable link for your bio, shop, CEO profile,
                  and interactive data stories.
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 border-t border-[#ECECE7] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/login"
                  className="rounded-xl bg-[#F3F3F1] px-5 py-2.5 text-sm font-medium text-[#1E2330] hover:bg-[#E5E5E0]"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="rounded-full bg-[#D2E823] px-5 py-2.5 text-sm font-semibold text-[#1E2330] hover:bg-[#C6DB1B]"
                >
                  Get started for free
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#6C717D]">
                <a
                  href={ACCOUNT_DOCS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#1E2330] hover:underline"
                >
                  Privacy Policy
                </a>
                <a
                  href={ACCOUNT_DOCS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#1E2330] hover:underline"
                >
                  Terms
                </a>
                <span>© {new Date().getFullYear()} Linkleaf. All rights reserved.</span>
              </div>
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}
