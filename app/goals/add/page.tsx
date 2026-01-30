"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function AddGoalPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [title, setTitle] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [deadline, setDeadline] = useState("");

  useEffect(() => {
    const protect = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        router.push("/login");
        return;
      }
      setLoading(false);
    };

    protect();
  }, [router]);

  const save = async () => {
    setErrorMsg("");

    const target = Number(targetAmount);

    if (!title.trim()) {
      setErrorMsg("Enter goal name.");
      return;
    }

    if (!targetAmount || Number.isNaN(target) || target <= 0) {
      setErrorMsg("Enter a valid target amount.");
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

    const { error } = await supabase.from("goals").insert([
      {
        user_id: user.id,
        title: title.trim(),
        target_amount: target,
        saved_amount: 0,
        deadline: deadline ? deadline : null,
      },
    ]);

    setSaving(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    router.push("/goals");
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050507] text-white flex items-center justify-center p-6">
        <p className="text-sm text-white/60">Loading...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#050507] text-white p-6">
      <div className="mx-auto w-full max-w-md space-y-4">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
          <p className="text-xs tracking-[0.45em] text-white/50">NEW GOAL</p>
          <h1 className="mt-3 text-2xl font-semibold">Create Savings Goal</h1>
          <p className="mt-2 text-sm text-white/60">
            Set a target and track progress.
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl space-y-4">
          <div>
            <p className="text-xs tracking-[0.35em] text-white/50">GOAL NAME</p>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Emergency fund / Bike / iPhone"
              className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-white/25"
            />
          </div>

          <div>
            <p className="text-xs tracking-[0.35em] text-white/50">
              TARGET AMOUNT
            </p>
            <input
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              type="number"
              placeholder="₹ Amount"
              className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-white/25"
            />
          </div>

          <div>
            <p className="text-xs tracking-[0.35em] text-white/50">DEADLINE</p>
            <input
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              type="date"
              className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-white/25"
            />
          </div>

          {errorMsg ? (
            <p className="text-xs text-red-200 border border-red-500/20 bg-red-500/10 rounded-2xl px-4 py-2">
              {errorMsg}
            </p>
          ) : null}

          <button
            onClick={save}
            disabled={saving}
            className="w-full rounded-2xl bg-white text-black px-4 py-3 text-sm font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Create Goal"}
          </button>

          <button
            onClick={() => router.push("/goals")}
            className="w-full rounded-2xl border border-white/15 px-4 py-3 text-sm font-medium text-white hover:bg-white/5"
          >
            Back
          </button>
        </div>

        <p className="text-center text-xs text-white/30">
          Luxury minimal • Goals done right
        </p>
      </div>
    </main>
  );
}
