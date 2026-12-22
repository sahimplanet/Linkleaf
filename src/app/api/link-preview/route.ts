import { NextRequest, NextResponse } from "next/server";
import type { LinkPreviewMeta } from "@/lib/types";

function isPrivateOrBlockedHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower === "127.0.0.1" ||
    lower === "0.0.0.0" ||
    lower === "::1" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal")
  ) {
    return true;
  }

  // Block private IPv4 ranges
  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(lower);
  if (ipv4Match) {
    const [, aStr, bStr] = ipv4Match;
    const a = Number(aStr);
    const b = Number(bStr);
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }
  return false;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#x27;/gi, "'")
    .trim();
}

function extractMeta(html: string, names: string[]): string {
  for (const name of names) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const patterns = [
      new RegExp(
        `<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']+)["']`,
        "i"
      ),
      new RegExp(
        `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${escaped}["']`,
        "i"
      ),
    ];
    for (const pattern of patterns) {
      const match = pattern.exec(html);
      if (match?.[1]) {
        return decodeHtmlEntities(match[1]).slice(0, 280);
      }
    }
  }
  return "";
}

function resolveAbsoluteUrl(candidate: string, base: URL): string | null {
  if (!candidate) return null;
  try {
    const resolved = new URL(candidate, base);
    if (resolved.protocol === "https:" || resolved.protocol === "http:") {
      return resolved.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get("url")?.trim() ?? "";
  if (!rawUrl) {
    return NextResponse.json({ error: "Missing url parameter" }, { status: 400 });
  }

  let parsed: URL;
  try {
    const withProtocol = /^https?:\/\//i.test(rawUrl)
      ? rawUrl
      : `https://${rawUrl}`;
    parsed = new URL(withProtocol);
  } catch {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return NextResponse.json(
      { error: "Only http and https URLs are supported" },
      { status: 400 }
    );
  }

  if (isPrivateOrBlockedHostname(parsed.hostname)) {
    return NextResponse.json(
      { error: "Private or local URLs are not allowed" },
      { status: 400 }
    );
  }

  const domain = parsed.hostname.replace(/^www\./, "");
  const fallback: LinkPreviewMeta = {
    url: parsed.toString(),
    domain,
    title: domain,
    description: parsed.pathname !== "/" ? parsed.pathname : `Visit ${domain}`,
    image: null,
    favicon: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`,
    fetched: false,
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);

  try {
    const res = await fetch(parsed.toString(), {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "LinkleafPreviewBot/1.0 (+https://linkleaf.app)",
        Accept: "text/html,application/xhtml+xml",
      },
    });

    if (!res.ok) {
      return NextResponse.json(fallback);
    }

    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html")) {
      return NextResponse.json(fallback);
    }

    const text = (await res.text()).slice(0, 120_000);
    const titleMatch = /<title[^>]*>([^<]+)<\/title>/i.exec(text);
    const ogTitle = extractMeta(text, ["og:title", "twitter:title"]);
    const ogDesc = extractMeta(text, [
      "og:description",
      "twitter:description",
      "description",
    ]);
    const ogImage = extractMeta(text, ["og:image", "twitter:image"]);
    const iconMatch =
      /<link[^>]+rel=["'](?:shortcut )?icon["'][^>]+href=["']([^"']+)["']/i.exec(
        text
      );

    const preview: LinkPreviewMeta = {
      url: parsed.toString(),
      domain,
      title:
        ogTitle ||
        (titleMatch?.[1] ? decodeHtmlEntities(titleMatch[1]).slice(0, 120) : domain),
      description: ogDesc || fallback.description,
      image: resolveAbsoluteUrl(ogImage, parsed),
      favicon:
        (iconMatch?.[1] ? resolveAbsoluteUrl(iconMatch[1], parsed) : null) ??
        fallback.favicon,
      fetched: true,
    };

    return NextResponse.json(preview);
  } catch {
    return NextResponse.json(fallback);
  } finally {
    clearTimeout(timer);
  }
}
