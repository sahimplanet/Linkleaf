import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/supabase/config";
import type { LinkItem, Profile, SocialLink } from "@/lib/types";
import { normalizeUsername } from "@/lib/validation";
import { ProfileView } from "@/components/profile-view";

export const dynamic = "force-dynamic";

async function loadPublicProfile(rawUsername: string) {
  const username = normalizeUsername(rawUsername);
  const supabase = await createClient();
  if (!supabase || !username) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .maybeSingle();

  if (!profile) return null;

  const [{ data: links }, { data: socials }] = await Promise.all([
    supabase
      .from("links")
      .select("*")
      .eq("user_id", profile.id)
      .eq("is_active", true)
      .order("position", { ascending: true }),
    supabase
      .from("social_links")
      .select("*")
      .eq("user_id", profile.id)
      .order("position", { ascending: true }),
  ]);

  return {
    profile: profile as Profile,
    links: (links ?? []) as LinkItem[],
    socials: (socials ?? []) as SocialLink[],
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const bundle = await loadPublicProfile(username);

  if (!bundle) {
    return {
      title: "Profile not found — Linkleaf",
      description: "This Linkleaf handle is available to claim.",
    };
  }

  const name = bundle.profile.display_name || `@${bundle.profile.username}`;
  const description =
    bundle.profile.bio || `Check out ${name}'s links on Linkleaf.`;

  return {
    title: `${name} (@${bundle.profile.username}) — Linkleaf`,
    description,
    openGraph: {
      title: `${name} on Linkleaf`,
      description,
      url: `${getSiteUrl()}/${bundle.profile.username}`,
      type: "profile",
      images: bundle.profile.avatar_url
        ? [{ url: bundle.profile.avatar_url }]
        : undefined,
    },
    twitter: {
      card: "summary",
      title: `${name} (@${bundle.profile.username})`,
      description,
    },
  };
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const bundle = await loadPublicProfile(username);

  if (!bundle) {
    notFound();
  }

  const shareUrl = `${getSiteUrl()}/${bundle.profile.username}`;

  return (
    <ProfileView
      profile={bundle.profile}
      links={bundle.links}
      socials={bundle.socials}
      shareUrl={shareUrl}
    />
  );
}
