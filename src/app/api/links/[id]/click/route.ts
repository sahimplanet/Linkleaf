import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid link id" }, { status: 400 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, skipped: true }, { status: 200 });
  }

  let referrer: string | null = null;
  try {
    const body = (await request.json()) as { referrer?: string };
    if (typeof body.referrer === "string" && body.referrer.trim()) {
      referrer = body.referrer.trim().slice(0, 255);
    }
  } catch {
    referrer = request.headers.get("referer")?.slice(0, 255) ?? null;
  }

  const { error } = await supabase.rpc("increment_link_click", {
    target_link_id: id,
    click_referrer: referrer,
  });

  if (error) {
    return NextResponse.json({ error: "Failed to track click" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
