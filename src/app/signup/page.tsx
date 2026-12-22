import Link from "next/link";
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
          Claim your Linkleaf
        </h1>
        <p className="mt-1.5 text-sm text-[#615A50]">
          Create your account and start building your page in seconds.
        </p>

        <div className="mt-6">
          <AuthForm
            mode="signup"
            initialHandle={params.handle ?? ""}
            supabaseConfigured={isConfigured}
          />
        </div>
      </main>

      <div className="h-6" />
    </div>
  );
}
