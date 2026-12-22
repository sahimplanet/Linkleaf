import Link from "next/link";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { LinkleafLogo } from "@/components/icons";
import { AuthForm } from "@/components/auth-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const { isConfigured } = getSupabaseConfig();

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F7F4EE] px-4 py-8 text-[#1D1B18] sm:px-6">
      <div className="mx-auto w-full max-w-6xl">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <LinkleafLogo className="h-8 w-8" />
          <span className="font-serif text-xl font-semibold tracking-tight">
            Linkleaf
          </span>
        </Link>
      </div>

      <main className="mx-auto my-10 w-full max-w-md rounded-3xl border border-[#E5DDD0] bg-[#FAF8F4] p-7 shadow-sm sm:p-9">
        <h1 className="font-serif text-3xl font-semibold tracking-tight">
          Welcome back
        </h1>
        <p className="mt-1.5 text-sm text-[#615A50]">
          Sign in to edit your profile, links, and theme.
        </p>

        {params.error === "auth_callback_failed" && (
          <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
            Could not verify that sign-in link. Please try signing in again.
          </p>
        )}

        <div className="mt-6">
          <AuthForm
            mode="login"
            nextPath={params.next}
            supabaseConfigured={isConfigured}
          />
        </div>
      </main>

      <div className="h-6" />
    </div>
  );
}
