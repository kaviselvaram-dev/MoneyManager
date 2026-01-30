"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function SettingsPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [currentLimit, setCurrentLimit] = useState<number>(320);
  const [inputLimit, setInputLimit] = useState<string>("320");

  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const load = async () => {
    setLoading(true);
    setSuccessMsg("");
    setErrorMsg("");

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (!user) {
      router.push("/login");
      return;
    }

    const { data: profileData, error } = await supabase
      .from("profiles")
      .select("daily_limit")
      .eq("user_id", user.id)
      .single();

    // If profile doesn't exist, create one
    if (error || !profileData) {
      const { error: insertError } = await supabase
        .from("profiles")
        .insert([{ user_id: user.id, daily_limit: 320 }]);

      if (insertError) {
        setErrorMsg(insertError.message);
      }

      setCurrentLimit(320);
      setInputLimit("320");
      setLoading(false);
      return;
    }

    const limit = Number(profileData.daily_limit ?? 320);
    setCurrentLimit(limit);
    setInputLimit(String(limit));
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async () => {
    setSuccessMsg("");
    setErrorMsg("");

    const value = Number(inputLimit);

    if (!inputLimit || Number.isNaN(value)) {
      setErrorMsg("Enter a valid number.");
      return;
    }

    if (value < 10) {
      setErrorMsg("Daily limit should be at least ₹10.");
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

    // update existing profile
    const { error } = await supabase
      .from("profiles")
      .update({ daily_limit: value })
      .eq("user_id", user.id);

    setSaving(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setCurrentLimit(value);
    setSuccessMsg("Daily limit updated successfully ✅");
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050507] text-white flex items-center justify-center p-6">
        <p className="text-sm text-white/60">Loading settings...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#050507] text-white p-6">
      <div className="mx-auto w-full max-w-md space-y-4">
        {/* Header */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
          <p className="text-xs tracking-[0.45em] text-white/50">SETTINGS</p>
          <h1 className="mt-3 text-2xl font-semibold">Daily Limit</h1>
          <p className="mt-2 text-sm text-white/60">
            Set your daily spending cap. Dashboard will calculate remaining.
          </p>
        </div>

        {/* Current limit */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
          <p className="text-xs tracking-[0.35em] text-white/50">
            CURRENT LIMIT
          </p>
          <p className="mt-2 text-4xl font-semibold">₹{currentLimit}</p>
          <p className="mt-2 text-xs text-white/40">
            Update it anytime. Changes apply instantly.
          </p>
        </div>

        {/* Update form */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl space-y-3">
          <p className="text-xs tracking-[0.35em] text-white/50">
            UPDATE LIMIT
          </p>

          <input
            className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none focus:border-white/25"
            placeholder="Daily limit (₹)"
            inputMode="numeric"
            type="number"
            value={inputLimit}
            onChange={(e) => setInputLimit(e.target.value)}
          />

          {errorMsg ? (
            <p className="text-xs text-red-200 border border-red-500/20 bg-red-500/10 rounded-2xl px-4 py-2">
              {errorMsg}
            </p>
          ) : null}

          {successMsg ? (
            <p className="text-xs text-green-200 border border-green-500/20 bg-green-500/10 rounded-2xl px-4 py-2">
              {successMsg}
            </p>
          ) : null}

          <button
            onClick={save}
            disabled={saving}
            className="w-full rounded-2xl bg-white text-black px-4 py-3 text-sm font-medium hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Daily Limit"}
          </button>

          <button
            onClick={() => router.push("/dashboard")}
            className="w-full rounded-2xl border border-white/15 px-4 py-3 text-sm font-medium text-white hover:bg-white/5"
          >
            Back to Dashboard
          </button>
        </div>

        <p className="text-center text-xs text-white/30">
          Minimal UI • Private • Built for daily use
        </p>
      </div>
    </main>
  );
}
