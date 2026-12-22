"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { normalizeUsername, validateUsernameFormat } from "@/lib/validation";

interface AuthFormProps {
  mode: "login" | "signup";
  initialHandle?: string;
  nextPath?: string;
  supabaseConfigured: boolean;
}

export function AuthForm({
  mode,
  initialHandle = "",
  nextPath = "/dashboard",
  supabaseConfigured,
}: AuthFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState(normalizeUsername(initialHandle));
  const [usernameStatus, setUsernameStatus] = useState<{
    checking: boolean;
    available: boolean | null;
    reason: string | null;
  }>({ checking: false, available: null, reason: null });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const normalizedUsername = normalizeUsername(username);
  const usernameFormatError =
    mode === "signup" && normalizedUsername
      ? validateUsernameFormat(normalizedUsername)
      : null;

  useEffect(() => {
    if (
      mode !== "signup" ||
      !normalizedUsername ||
      usernameFormatError ||
      !supabaseConfigured
    ) {
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setUsernameStatus({ checking: true, available: null, reason: null });
      try {
        const res = await fetch(
          `/api/username/check?u=${encodeURIComponent(normalizedUsername)}`
        );
        const data = (await res.json()) as {
          available: boolean;
          reason: string | null;
        };
        if (!cancelled) {
          setUsernameStatus({
            checking: false,
            available: data.available,
            reason: data.reason,
          });
        }
      } catch {
        if (!cancelled) {
          setUsernameStatus({ checking: false, available: null, reason: null });
        }
      }
    }, 320);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [normalizedUsername, usernameFormatError, mode, supabaseConfigured]);

  const effectiveUsernameStatus = !normalizedUsername
    ? { checking: false, available: null as boolean | null, reason: null as string | null }
    : usernameFormatError
      ? { checking: false, available: false, reason: usernameFormatError }
      : !supabaseConfigured
        ? { checking: false, available: true, reason: null }
        : usernameStatus;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!supabaseConfigured) {
      setError(
        "Supabase environment variables are not configured yet. Connect your Supabase project to enable sign-in and account creation."
      );
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();

      if (mode === "login") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) {
          setError(signInError.message);
          return;
        }
        const safeNext =
          nextPath.startsWith("/") && !nextPath.startsWith("//")
            ? nextPath
            : "/dashboard";
        router.push(safeNext);
        router.refresh();
      } else {
        const cleanedHandle = normalizeUsername(username);
        const formatErr = validateUsernameFormat(cleanedHandle);
        if (formatErr) {
          setError(formatErr);
          return;
        }
        if (effectiveUsernameStatus.available === false) {
          setError(effectiveUsernameStatus.reason ?? "Please choose an available handle.");
          return;
        }
        if (password.length < 6) {
          setError("Password must be at least 6 characters.");
          return;
        }

        const redirectTo =
          typeof window !== "undefined"
            ? `${window.location.origin}/auth/callback?next=/dashboard`
            : undefined;

        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: redirectTo,
            data: {
              username: cleanedHandle,
              display_name: displayName.trim() || cleanedHandle,
            },
          },
        });

        if (signUpError) {
          setError(signUpError.message);
          return;
        }

        if (data.session) {
          router.push("/dashboard");
          router.refresh();
        } else {
          setNotice(
            "Check your email to confirm your account, then sign in to start customizing your Linkleaf page."
          );
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!supabaseConfigured && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300/70 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            Supabase isn&apos;t connected in this environment yet. Add{" "}
            <code className="font-mono font-semibold">
              NEXT_PUBLIC_SUPABASE_URL
            </code>{" "}
            and{" "}
            <code className="font-mono font-semibold">
              NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
            </code>{" "}
            to enable authentication.
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          <span>{notice}</span>
        </div>
      )}

      {mode === "signup" && (
        <>
          <div>
            <label
              htmlFor="username"
              className="mb-1.5 block text-xs font-medium text-[#4B443B]"
            >
              Your Linkleaf handle
            </label>
            <div className="flex items-center rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2.5 focus-within:border-[#1D3C2E] focus-within:ring-2 focus-within:ring-[#A7E08E]/50">
              <span className="font-mono text-sm text-[#7A7165]">@</span>
              <input
                id="username"
                name="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(normalizeUsername(e.target.value))}
                placeholder="yourname"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className="w-full bg-transparent pl-1 font-mono text-sm text-[#1D1B18] placeholder:text-[#B4AB9E] focus:outline-none"
              />
              {effectiveUsernameStatus.checking && (
                <Loader2 className="h-4 w-4 animate-spin text-[#7A7165]" />
              )}
              {!effectiveUsernameStatus.checking && effectiveUsernameStatus.available === true && (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              )}
            </div>
            {effectiveUsernameStatus.reason && (
              <p className="mt-1 text-xs text-red-700">{effectiveUsernameStatus.reason}</p>
            )}
            {!effectiveUsernameStatus.reason && effectiveUsernameStatus.available === true && username && (
              <p className="mt-1 text-xs text-emerald-700">
                @{normalizeUsername(username)} is available
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="displayName"
              className="mb-1.5 block text-xs font-medium text-[#4B443B]"
            >
              Display name
            </label>
            <input
              id="displayName"
              name="displayName"
              type="text"
              maxLength={60}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Amara Ochieng"
              className="w-full rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2.5 text-sm text-[#1D1B18] placeholder:text-[#B4AB9E] focus:border-[#1D3C2E] focus:ring-2 focus:ring-[#A7E08E]/50 focus:outline-none"
            />
          </div>
        </>
      )}

      <div>
        <label
          htmlFor="email"
          className="mb-1.5 block text-xs font-medium text-[#4B443B]"
        >
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2.5 text-sm text-[#1D1B18] placeholder:text-[#B4AB9E] focus:border-[#1D3C2E] focus:ring-2 focus:ring-[#A7E08E]/50 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-1.5 block text-xs font-medium text-[#4B443B]"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={mode === "signup" ? 6 : undefined}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={mode === "signup" ? "At least 6 characters" : "••••••••"}
          className="w-full rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2.5 text-sm text-[#1D1B18] placeholder:text-[#B4AB9E] focus:border-[#1D3C2E] focus:ring-2 focus:ring-[#A7E08E]/50 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1D3C2E] px-5 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#27513E] disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {mode === "login" ? "Signing in…" : "Creating account…"}
          </>
        ) : (
          <>
            {mode === "login" ? "Sign in" : "Create your Linkleaf"}
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>

      <p className="pt-2 text-center text-xs text-[#6B6358]">
        {mode === "login" ? (
          <>
            New to Linkleaf?{" "}
            <Link
              href="/signup"
              className="font-medium text-[#1D3C2E] underline underline-offset-4 hover:text-[#2F5D46]"
            >
              Claim your handle
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-[#1D3C2E] underline underline-offset-4 hover:text-[#2F5D46]"
            >
              Sign in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
