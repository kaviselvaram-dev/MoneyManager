"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function BudgetPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [dailyLimit, setDailyLimit] = useState("320");
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;

      if (!user) {
        router.push("/login");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("daily_limit")
        .eq("user_id", user.id)
        .single();

      if (!error && data) {
        setDailyLimit(String(data.daily_limit));
      }

      setLoading(false);
    };

    load();
  }, [router]);

  const save = async () => {
    setMsg("");

    const n = Number(dailyLimit);
    if (!dailyLimit || isNaN(n) || n <= 0) {
      setMsg("Enter a valid daily limit.");
      return;
    }

    setSaving(true);

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (!user) {
      setSaving(false);
      router.push("/login");
      return;
    }

    const { error } = await supabase.from("profiles").upsert({
      user_id: user.id,
      daily_limit: n,
    });

    setSaving(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    setMsg("Saved ✅");
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#0B0B0C] text-white flex items-center justify-center p-6">
        <p className="text-sm text-white/60">Loading budget...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0B0B0C] text-white p-6 flex items-center justify-center">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
        <p className="text-xs tracking-[0.35em] text-white/50">BUDGET</p>
        <h1 className="mt-3 text-2xl font-semibold">Daily limit</h1>
        <p className="mt-2 text-sm text-white/60">
          Auto mode will come after launch. For now set manually.
        </p>

        <div className="mt-6 space-y-3">
          <input
            className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm"
            placeholder="Daily limit ₹"
            value={dailyLimit}
            onChange={(e) => setDailyLimit(e.target.value)}
          />

          {msg ? (
            <p className="text-xs text-white/70 border border-white/10 bg-black/30 rounded-2xl px-4 py-2">
              {msg}
            </p>
          ) : null}

          <button
            onClick={save}
            disabled={saving}
            className="w-full rounded-2xl bg-white text-black px-4 py-3 text-sm font-medium hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Budget"}
          </button>

          <a
            href="/dashboard"
            className="block text-center text-xs text-white/50 hover:text-white/80 pt-2"
          >
            ← Back to dashboard
          </a>
        </div>
      </div>
    </main>
  );
}
