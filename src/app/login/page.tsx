"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type AuthMode = "signin" | "signup";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const isBusy = isSubmitting || isRedirecting;

  function switchMode(nextMode: AuthMode) {
    if (isBusy || nextMode === mode) return;
    setMode(nextMode);
    setEmail("");
    setPassword("");
    setShowPassword(false);
    setErrorMessage(null);
    setInfoMessage(null);
    setFormKey((k) => k + 1);
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isBusy) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail || password.length < 6) {
      setErrorMessage(
        "Please enter a valid email and a password of at least 6 characters."
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setInfoMessage(null);

    try {
      const supabase = createClient();

      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (error) {
          setErrorMessage(error.message);
          return;
        }
        setIsRedirecting(true);
        router.replace("/");
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
        });
        if (error) {
          setErrorMessage(error.message);
          return;
        }
        if (data.session) {
          setIsRedirecting(true);
          router.replace("/");
          router.refresh();
        } else {
          setEmail("");
          setPassword("");
          setShowPassword(false);
          setFormKey((k) => k + 1);
          setInfoMessage(
            "Account created! Check your email to confirm, then sign in."
          );
        }
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Authentication failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-x-clip bg-slate-50 px-4 py-10 text-slate-900 sm:px-6 sm:py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.16),_transparent_70%)]"
      />

      <div className="relative w-full max-w-md space-y-6">
        <header className="space-y-2 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/80 px-3 py-1 text-xs font-medium text-indigo-700 shadow-xs backdrop-blur-xs">
            <span className="h-2 w-2 rounded-full bg-indigo-500" />
            Workspace
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">
            {mode === "signin" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="text-sm text-slate-500">
            {mode === "signin"
              ? "Sign in to access your private todos."
              : "Sign up to start organizing your tasks securely."}
          </p>
        </header>

        <section
          aria-labelledby="auth-form-heading"
          aria-busy={isBusy}
          className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/5 sm:p-7"
        >
          {isBusy && (
            <div
              role="status"
              aria-live="polite"
              className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white/90 px-6 text-center backdrop-blur-xs"
            >
              <span
                aria-hidden="true"
                className="h-7 w-7 animate-spin rounded-full border-[3px] border-indigo-200 border-t-indigo-600"
              />
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-slate-900">
                  {isRedirecting
                    ? "Opening your workspace..."
                    : mode === "signin"
                      ? "Signing you in..."
                      : "Creating your account..."}
                </p>
                <p className="text-xs text-slate-500">Just a moment</p>
              </div>
            </div>
          )}

          <h2 id="auth-form-heading" className="sr-only">
            {mode === "signin" ? "Sign in form" : "Sign up form"}
          </h2>

          <div
            role="group"
            aria-label="Authentication mode"
            className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100/90 p-1"
          >
            <button
              type="button"
              aria-pressed={mode === "signin"}
              disabled={isBusy}
              onClick={() => switchMode("signin")}
              className={`min-h-11 touch-manipulation cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed sm:text-xs ${
                mode === "signin"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              aria-pressed={mode === "signup"}
              disabled={isBusy}
              onClick={() => switchMode("signup")}
              className={`min-h-11 touch-manipulation cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed sm:text-xs ${
                mode === "signup"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Sign Up
            </button>
          </div>

          <form key={formKey} onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="auth-email"
                className="block text-sm font-medium text-slate-700"
              >
                Email
              </label>
              <input
                id="auth-email"
                name="email"
                type="email"
                inputMode="email"
                enterKeyHint="next"
                required
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                disabled={isBusy}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                className="block min-h-12 w-full touch-manipulation rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-60 user-invalid:border-rose-400"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-medium text-slate-700"
                >
                  Password
                </label>
                <span id="auth-password-hint" className="text-xs text-slate-400">
                  Min. 6 characters
                </span>
              </div>
              <div className="relative">
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  enterKeyHint="go"
                  required
                  minLength={6}
                  autoComplete={
                    mode === "signin" ? "current-password" : "new-password"
                  }
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  disabled={isBusy}
                  placeholder="At least 6 characters"
                  aria-describedby="auth-password-hint"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="block min-h-12 w-full touch-manipulation rounded-xl border border-slate-300 bg-slate-50/50 py-2.5 pr-16 pl-3.5 text-base text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-60 user-invalid:border-rose-400"
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  disabled={isBusy}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-1 right-1 inline-flex min-w-12 touch-manipulation cursor-pointer items-center justify-center rounded-lg px-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                aria-live="assertive"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
              >
                <span aria-hidden="true" className="mt-0.5 font-bold">
                  !
                </span>
                <p>{errorMessage}</p>
              </div>
            )}

            {infoMessage && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2.5 text-sm text-indigo-800"
              >
                <p>{infoMessage}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isBusy}
              className="mt-2 inline-flex min-h-12 w-full touch-manipulation cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-xs shadow-indigo-600/20 transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:bg-indigo-400"
            >
              {isBusy && (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                />
              )}
              {isRedirecting
                ? "Redirecting..."
                : isSubmitting
                  ? mode === "signin"
                    ? "Signing in..."
                    : "Creating account..."
                  : mode === "signin"
                    ? "Sign In"
                    : "Create Account"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
