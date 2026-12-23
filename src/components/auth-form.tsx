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
import { calculateAgeFromDob, validateTeenAge14to18 } from "@/lib/age-validation";
import { ACCOUNT_DOCS_URL } from "@/lib/external-links";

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
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [username, setUsername] = useState(normalizeUsername(initialHandle));
  const [usernameStatus, setUsernameStatus] = useState<{
    checking: boolean;
    available: boolean | null;
    reason: string | null;
  }>({ checking: false, available: null, reason: null });

  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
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

  const handleGoogleSignIn = async () => {
    setError(null);
    setNotice(null);
    if (!supabaseConfigured) {
      setError(
        "Supabase environment variables are not configured yet. Connect your Supabase project and enable the Google provider to continue with Google."
      );
      return;
    }

    setGoogleLoading(true);
    try {
      const supabase = createClient();
      const safeNext =
        nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : "/dashboard";
      const redirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`
          : undefined;
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          queryParams:
            mode === "signup" && normalizedUsername
              ? { prompt: "select_account" }
              : undefined,
        },
      });
      if (oauthError) {
        setError(oauthError.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed.");
    } finally {
      setGoogleLoading(false);
    }
  };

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
        const dobErr = validateTeenAge14to18(dateOfBirth);
        if (dobErr) {
          setError(dobErr);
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
              date_of_birth: dateOfBirth,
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

      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={googleLoading || submitting}
        className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-[#D8CFC0] bg-white px-5 py-2.5 text-sm font-medium text-[#1D1B18] shadow-xs transition-colors hover:bg-[#F3EFE6] disabled:opacity-60"
      >
        {googleLoading ? (
          <Loader2 className="h-4 w-4 animate-spin text-[#1D3C2E]" />
        ) : (
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
        )}
        <span>Continue with Google</span>
      </button>

      <div className="relative flex items-center py-0.5">
        <div className="flex-grow border-t border-[#E5DDD0]" />
        <span className="mx-3 shrink-0 text-[11px] font-medium uppercase tracking-wider text-[#8C8375]">
          or with email
        </span>
        <div className="flex-grow border-t border-[#E5DDD0]" />
      </div>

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

          <div>
            <label
              htmlFor="dateOfBirth"
              className="mb-1.5 block text-xs font-medium text-[#4B443B]"
            >
              Date of birth <span className="text-[#7A7165]">(must be 14–18 years old)</span>
            </label>
            <input
              id="dateOfBirth"
              name="dateOfBirth"
              type="date"
              required
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              className="w-full rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2.5 text-sm text-[#1D1B18] focus:border-[#1D3C2E] focus:ring-2 focus:ring-[#A7E08E]/50 focus:outline-none"
            />
            {dateOfBirth && (() => {
              const age = calculateAgeFromDob(dateOfBirth);
              if (age === null) return null;
              const eligible = age >= 14 && age <= 18;
              return (
                <p
                  className={`mt-1 text-xs ${
                    eligible ? "text-emerald-700" : "text-red-700"
                  }`}
                >
                  {eligible
                    ? `Age ${age} — eligible to sign up`
                    : `Age ${age} — accounts are strictly for ages 14 to 18`}
                </p>
              );
            })()}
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
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label
            htmlFor="password"
            className="block text-xs font-medium text-[#4B443B]"
          >
            Password
          </label>
          {mode === "login" && (
            <a
              href={ACCOUNT_DOCS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-[#1D3C2E] underline underline-offset-4 hover:text-[#2F5D46]"
            >
              Forgot password?
            </a>
          )}
        </div>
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

      <p className="text-center text-[11px] leading-relaxed text-[#7A7165]">
        By continuing, you agree to Linkleaf&apos;s{" "}
        <a
          href={ACCOUNT_DOCS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-[#1D3C2E] underline underline-offset-2 hover:text-[#2F5D46]"
        >
          Terms
        </a>{" "}
        and{" "}
        <a
          href={ACCOUNT_DOCS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-[#1D3C2E] underline underline-offset-2 hover:text-[#2F5D46]"
        >
          Privacy Policy
        </a>
        .
      </p>
    </form>
  );
}
