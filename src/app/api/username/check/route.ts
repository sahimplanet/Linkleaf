import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { normalizeUsername, validateUsernameFormat } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("u") ?? "";
  const username = normalizeUsername(raw);

  const formatError = validateUsernameFormat(username);
  if (formatError) {
    return NextResponse.json({
      available: false,
      username,
      reason: formatError,
    });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({
      available: true,
      username,
      reason: null,
      unconfigured: true,
    });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: existing, error } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", username)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { available: false, username, reason: "Unable to check availability right now." },
      { status: 500 }
    );
  }

  if (existing && (!user || existing.id !== user.id)) {
    return NextResponse.json({
      available: false,
      username,
      reason: `@${username} is already taken.`,
    });
  }

  return NextResponse.json({
    available: true,
    username,
    reason: null,
  });
}
