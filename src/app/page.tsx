import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Palette,
  QrCode,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { LinkleafLogo } from "@/components/icons";
import { LandingDemo } from "@/components/landing-demo";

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
    <div className="min-h-screen bg-[#F7F4EE] text-[#1D1B18]">
      {/* Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#E7E0D4]/80 bg-[#F7F4EE]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <LinkleafLogo className="h-8 w-8" />
            <span className="font-serif text-xl font-semibold tracking-tight">
              Linkleaf
            </span>
          </Link>

          <nav className="flex items-center gap-2.5 sm:gap-3">
            {isSignedIn ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-[#1D3C2E] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#27513E]"
              >
                Open studio
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-full px-3.5 py-2 text-sm font-medium text-[#4B443B] transition-colors hover:bg-[#EAE4D8] hover:text-[#1D1B18]"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1D3C2E] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#27513E]"
                >
                  Claim handle
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-12 pb-20 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:pt-16 lg:pb-28">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#DFD6C7] bg-white/80 px-3.5 py-1.5 text-xs font-medium text-[#2F5D46]">
              <Sparkles className="h-3.5 w-3.5" />
              Custom profiles, themes, QR sharing & click stats
            </div>

            <h1 className="mt-6 font-serif text-4xl leading-[1.08] font-semibold tracking-tight text-[#1D1B18] sm:text-5xl lg:text-6xl">
              One calm link for everything you make.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5F584E] sm:text-lg">
              Build a personal link-in-bio page that feels like yours. Set your
              handle, photo, bio, social icons, and favorite theme — then see
              which links resonate with real-time click analytics.
            </p>

            {/* Claim handle form */}
            <form
              action="/signup"
              method="GET"
              className="mt-8 flex max-w-md flex-col gap-2.5 sm:flex-row"
            >
              <div className="flex flex-1 items-center rounded-full border border-[#D8CFC0] bg-white px-4 py-2.5 shadow-sm focus-within:border-[#1D3C2E] focus-within:ring-2 focus-within:ring-[#A7E08E]/50">
                <span className="font-mono text-sm text-[#7A7165]">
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
                  className="w-full bg-transparent font-mono text-sm text-[#1D1B18] placeholder:text-[#B4AB9E] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#1D3C2E] px-6 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#27513E]"
              >
                Get started
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#6B6358]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#2F5D46]" />
                Powered by Supabase Auth & Storage
              </span>
              <span className="inline-flex items-center gap-1.5">
                <QrCode className="h-4 w-4 text-[#2F5D46]" />
                Instant QR code download
              </span>
            </div>
          </div>

          <div className="flex justify-center lg:justify-end">
            <LandingDemo />
          </div>
        </section>

        {/* Feature cards */}
        <section className="border-t border-[#E7E0D4] bg-white/60 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-xl">
              <p className="font-mono text-xs uppercase tracking-widest text-[#2F5D46]">
                Designed for clarity
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
                Everything you need, without the clutter.
              </h2>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              <div className="rounded-3xl border border-[#E5DDD0] bg-white p-7 shadow-xs">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EEF4EE] text-[#1D3C2E]">
                  <Palette className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-serif text-xl font-semibold">
                  Profile & curated themes
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#615A50]">
                  Upload your avatar, customize your username, bio, location,
                  and social icons across six editorial color palettes and four
                  button shapes.
                </p>
              </div>

              <div className="rounded-3xl border border-[#E5DDD0] bg-white p-7 shadow-xs">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EEF4EE] text-[#1D3C2E]">
                  <QrCode className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-serif text-xl font-semibold">
                  Live preview & QR sharing
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#615A50]">
                  Reorder, edit, or toggle links inside a side-by-side live
                  phone studio. Share your URL anywhere or save a crisp PNG QR
                  code for print.
                </p>
              </div>

              <div className="rounded-3xl border border-[#E5DDD0] bg-white p-7 shadow-xs">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EEF4EE] text-[#1D3C2E]">
                  <BarChart3 className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-serif text-xl font-semibold">
                  Privacy-friendly click stats
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#615A50]">
                  See total clicks, your top-performing links, and a clean 7-day
                  trend chart directly in your dashboard with zero third-party
                  trackers.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E7E0D4] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-[#6B6358] sm:flex-row sm:px-6">
          <div className="inline-flex items-center gap-2">
            <LinkleafLogo className="h-5 w-5" />
            <span className="font-medium text-[#1D1B18]">Linkleaf</span>
          </div>
          <p>Built with Next.js, Supabase, and Vercel.</p>
        </div>
      </footer>
    </div>
  );
}
