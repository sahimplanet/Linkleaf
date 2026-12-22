import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LinkleafLogo } from "@/components/icons";

export default function ProfileNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F4EE] px-6 text-center text-[#1D1B18]">
      <Link href="/" className="mb-8 inline-flex items-center gap-2">
        <LinkleafLogo className="h-8 w-8" />
        <span className="font-serif text-xl font-semibold tracking-tight">
          Linkleaf
        </span>
      </Link>
      <div className="max-w-md rounded-3xl border border-[#E5DDD0] bg-white p-10 shadow-sm">
        <p className="font-mono text-xs uppercase tracking-widest text-[#6B6358]">
          404 — Unclaimed leaf
        </p>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight">
          This handle isn&apos;t taken yet
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#615A50]">
          The page you&apos;re looking for doesn&apos;t exist. It might have been
          renamed — or it could be yours.
        </p>
        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/signup"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1D3C2E] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#27513E]"
          >
            Claim this link
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-[#E5DDD0] bg-[#FAF8F4] px-5 py-2.5 text-sm font-medium text-[#1D1B18] transition-colors hover:bg-[#EFEAE0]"
          >
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
