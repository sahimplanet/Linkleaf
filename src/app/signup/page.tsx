import Link from "next/link";
import { BarChart3, Palette, QrCode, ShoppingBag, Sparkles } from "lucide-react";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { LinkleafLogo } from "@/components/icons";
import { AuthForm } from "@/components/auth-form";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ handle?: string }>;
}) {
  const params = await searchParams;
  const { isConfigured } = getSupabaseConfig();

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F7F4EE] px-4 py-6 text-[#1D1B18] sm:px-6 lg:py-8">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <LinkleafLogo className="h-8 w-8" />
          <span className="font-serif text-xl font-semibold tracking-tight">
            Linkleaf
          </span>
        </Link>
        <Link
          href="/login"
          className="rounded-full px-3.5 py-1.5 text-sm font-medium text-[#4B443B] transition-colors hover:bg-[#EAE4D8] hover:text-[#1D1B18]"
        >
          Sign in
        </Link>
      </div>

      <main className="mx-auto my-6 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[#E5DDD0] bg-[#FAF8F4] shadow-sm lg:grid-cols-[1.05fr_0.95fr]">
        {/* Left landscape editorial panel */}
        <section className="flex flex-col justify-between border-b border-[#E5DDD0] bg-[#1D3C2E] p-7 text-[#F7F4EE] sm:p-10 lg:border-r lg:border-b-0">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A7E08E]/30 bg-[#27513E] px-3 py-1 text-xs font-medium text-[#A7E08E]">
              <Sparkles className="h-3.5 w-3.5" />
              Link-in-bio, shop & remixable analytics
            </div>

            <h1 className="mt-6 font-serif text-3xl leading-[1.12] font-semibold tracking-tight sm:text-4xl">
              Claim your Linkleaf
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#DDE7DC]">
              Create a calm home for your links, blended background themes,
              digital shop, creator app picks, and interactive charts you can
              remix and share.
            </p>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <Palette className="h-4 w-4 text-[#A7E08E]" />
              <div className="mt-2.5 text-sm font-medium">Theme Visualizer</div>
              <p className="mt-1 text-xs text-[#C7D7C6]">
                Upload blended backgrounds, edit tokens & toggle RTL motion.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <ShoppingBag className="h-4 w-4 text-[#A7E08E]" />
              <div className="mt-2.5 text-sm font-medium">Sell on the go</div>
              <p className="mt-1 text-xs text-[#C7D7C6]">
                Launch a creator shop with instant order capture & revenue stats.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <BarChart3 className="h-4 w-4 text-[#A7E08E]" />
              <div className="mt-2.5 text-sm font-medium">Remixable Charts</div>
              <p className="mt-1 text-xs text-[#C7D7C6]">
                Interactive bar, area & donut visualizations to export & share.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <QrCode className="h-4 w-4 text-[#A7E08E]" />
              <div className="mt-2.5 text-sm font-medium">Link Previews & QR</div>
              <p className="mt-1 text-xs text-[#C7D7C6]">
                Preview cards before publishing and download crisp QR codes.
              </p>
            </div>
          </div>
        </section>

        {/* Right signup form panel */}
        <section className="flex flex-col justify-center p-7 sm:p-9 lg:p-10">
          <div className="mb-5">
            <h2 className="font-serif text-2xl font-semibold tracking-tight text-[#1D1B18]">
              Create your account
            </h2>
            <p className="mt-1 text-sm text-[#615A50]">
              Start building your page in seconds
              {!isConfigured && (
                <>
                  {" "}
                  — or{" "}
                  <Link
                    href="/dashboard"
                    className="font-medium text-[#1D3C2E] underline underline-offset-4 hover:text-[#2F5D46]"
                  >
                    open the studio
                  </Link>{" "}
                  right away
                </>
              )}
              .
            </p>
          </div>

          <AuthForm
            mode="signup"
            initialHandle={params.handle ?? ""}
            supabaseConfigured={isConfigured}
          />
        </section>
      </main>

      <div className="h-2" />
    </div>
  );
}
