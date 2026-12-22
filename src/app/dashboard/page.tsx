import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/supabase/config";
import type { LinkClickPoint, LinkItem, Profile, SocialLink } from "@/lib/types";
import { normalizeUsername } from "@/lib/validation";
import { DashboardEditor } from "@/components/dashboard-editor";
import { LinkleafLogo } from "@/components/icons";

export const dynamic = "force-dynamic";

function buildSevenDaySeries(
  rows: Array<{ clicked_at: string }>
): LinkClickPoint[] {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const key = new Date(row.clicked_at).toISOString().slice(0, 10);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const points: LinkClickPoint[] = [];
  const formatter = new Intl.DateTimeFormat("en-US", { weekday: "short" });
  const now = new Date();

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(now);
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCDate(date.getUTCDate() - offset);
    const key = date.toISOString().slice(0, 10);
    points.push({
      date: key,
      label: formatter.format(date),
      clicks: counts.get(key) ?? 0,
    });
  }

  return points;
}

export default async function DashboardPage() {
  const supabase = await createClient();

  if (!supabase) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F4EE] px-4 text-center text-[#1D1B18]">
        <Link href="/" className="mb-8 inline-flex items-center gap-2">
          <LinkleafLogo className="h-8 w-8" />
          <span className="font-serif text-xl font-semibold">Linkleaf</span>
        </Link>
        <div className="max-w-md rounded-3xl border border-amber-300/70 bg-amber-50 p-8 text-amber-950">
          <AlertCircle className="mx-auto h-6 w-6 text-amber-700" />
          <h1 className="mt-3 font-serif text-2xl font-semibold">
            Connect Supabase to unlock your studio
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-amber-900">
            Set{" "}
            <code className="font-mono font-semibold">
              NEXT_PUBLIC_SUPABASE_URL
            </code>{" "}
            and{" "}
            <code className="font-mono font-semibold">
              NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
            </code>{" "}
            to enable user profiles, authentication, and link management.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex rounded-full bg-[#1D3C2E] px-5 py-2 text-sm font-medium text-white"
          >
            Back home
          </Link>
        </div>
      </main>
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard");
  }

  let { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  // Safety fallback if the auth trigger wasn't active when the account was created
  if (!profile) {
    const rawMetaHandle =
      typeof user.user_metadata?.username === "string"
        ? user.user_metadata.username
        : (user.email ?? "user").split("@")[0];
    let candidate = normalizeUsername(rawMetaHandle);
    if (candidate.length < 3) {
      candidate = `leaf${user.id.replace(/-/g, "").slice(0, 6)}`;
    }
    const displayName =
      typeof user.user_metadata?.display_name === "string"
        ? user.user_metadata.display_name
        : candidate;

    const { data: created } = await supabase
      .from("profiles")
      .upsert({
        id: user.id,
        username: candidate,
        display_name: displayName,
      })
      .select("*")
      .single();

    profile = created;
  }

  if (!profile) {
    redirect("/login");
  }

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);
  sevenDaysAgo.setUTCHours(0, 0, 0, 0);

  const [{ data: links }, { data: socials }, { data: clickRows }] =
    await Promise.all([
      supabase
        .from("links")
        .select("*")
        .eq("user_id", user.id)
        .order("position", { ascending: true }),
      supabase
        .from("social_links")
        .select("*")
        .eq("user_id", user.id)
        .order("position", { ascending: true }),
      supabase
        .from("link_clicks")
        .select("clicked_at")
        .eq("profile_id", user.id)
        .gte("clicked_at", sevenDaysAgo.toISOString()),
    ]);

  return (
    <DashboardEditor
      initialProfile={profile as Profile}
      initialLinks={(links ?? []) as LinkItem[]}
      initialSocials={(socials ?? []) as SocialLink[]}
      clickSeries={buildSevenDaySeries(clickRows ?? [])}
      siteUrl={getSiteUrl()}
      userEmail={user.email ?? ""}
    />
  );
}
