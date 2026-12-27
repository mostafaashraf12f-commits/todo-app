"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AuthBar() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadUser() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!cancelled) {
        setUserEmail(user?.email ?? null);
      }
    }
    loadUser();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleLogout() {
    if (isSigningOut) return;
    setIsSigningOut(true);

    try {
      const supabase = createClient();

      await supabase.auth.signOut();
      router.push("/login");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {userEmail && (
        <span className="max-w-52 truncate rounded-full border border-slate-200/80 bg-white/80 px-3 py-1 text-xs font-medium text-slate-600 shadow-xs backdrop-blur-xs">
          {userEmail}
        </span>
      )}
      <button
        type="button"
        onClick={handleLogout}
        disabled={isSigningOut}
        className="min-h-8 cursor-pointer rounded-full border border-slate-200/80 bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSigningOut ? "Signing out..." : "Log out"}
      </button>
    </div>
  );
}
