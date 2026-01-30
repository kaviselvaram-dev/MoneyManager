"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

type Goal = {
  id: string;
  title: string;
  target_amount: number;
  saved_amount: number;
  deadline: string | null;
  created_at: string;
};

export default function GoalDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const [addAmount, setAddAmount] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setErrorMsg("");

    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      router.push("/login");
      return;
    }

    const { data, error } = await supabase
      .from("goals")
      .select("id,title,target_amount,saved_amount,deadline,created_at")
      .eq("id", id)
      .single();

    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
      return;
    }

    setGoal(data as Goal);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const progress = useMemo(() => {
    if (!goal) return 0;
    const target = Number(goal.target_amount);
    const saved = Number(goal.saved_amount);
    if (target <= 0) return 0;
    return Math.min(100, (saved / target) * 100);
  }, [goal]);

  const dailySuggestion = useMemo(() => {
    if (!goal || !goal.deadline) return null;

    const now = new Date();
    const deadline = new Date(goal.deadline);
    const diff = Math.ceil(
      (deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    const remaining = Number(goal.target_amount) - Number(goal.saved_amount);
    if (diff <= 0 || remaining <= 0) return null;

    return Math.ceil(remaining / diff);
  }, [goal]);

  const addSavings = async () => {
    setErrorMsg("");

    if (!goal) return;

    const amt = Number(addAmount);
    if (!addAmount || Number.isNaN(amt) || amt <= 0) {
      setErrorMsg("Enter a valid savings amount.");
      return;
    }

    setSaving(true);

    const newSaved = Number(goal.saved_amount) + amt;

    const { error } = await supabase
      .from("goals")
      .update({ saved_amount: newSaved })
      .eq("id", goal.id);

    setSaving(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setAddAmount("");
    load();
  };

  const deleteGoal = async () => {
    if (!goal) return;

    const ok = confirm("Delete this goal?");
    if (!ok) return;

    const { error } = await supabase.from("goals").delete().eq("id", goal.id);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    router.push("/goals");
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050507] text-white flex items-center justify-center p-6">
        <p className="text-sm text-white/60">Loading goal...</p>
      </main>
    );
  }

  if (!goal) {
    return (
      <main className="min-h-screen bg-[#050507] text-white flex items-center justify-center p-6">
        <p className="text-sm text-white/60">Goal not found.</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#050507] text-white p-6">
      <div className="mx-auto w-full max-w-md space-y-4">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
          <p className="text-xs tracking-[0.45em] text-white/50">GOAL</p>
          <h1 className="mt-3 text-2xl font-semibold">{goal.title}</h1>

          <p className="mt-2 text-sm text-white/60">
            Target: ₹{Math.round(Number(goal.target_amount))} • Saved: ₹
            {Math.round(Number(goal.saved_amount))}
            {goal.deadline ? ` • Deadline: ${goal.deadline}` : ""}
          </p>

          <div className="mt-4 h-2 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-white"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="mt-2 text-xs text-white/50">
            Progress: {Math.round(progress)}%
          </p>

          {dailySuggestion ? (
            <div className="mt-4 rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white/80">
              Suggested daily saving: <b>₹{dailySuggestion}</b>
            </div>
          ) : null}
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl space-y-3">
          <p className="text-xs tracking-[0.35em] text-white/50">ADD SAVINGS</p>

          <input
            value={addAmount}
            onChange={(e) => setAddAmount(e.target.value)}
            type="number"
            placeholder="₹ Amount"
            className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-white/25"
          />

          {errorMsg ? (
            <p className="text-xs text-red-200 border border-red-500/20 bg-red-500/10 rounded-2xl px-4 py-2">
              {errorMsg}
            </p>
          ) : null}

          <button
            onClick={addSavings}
            disabled={saving}
            className="w-full rounded-2xl bg-white text-black px-4 py-3 text-sm font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Adding..." : "Add Savings"}
          </button>

          <button
            onClick={() => router.push("/goals")}
            className="w-full rounded-2xl border border-white/15 px-4 py-3 text-sm font-medium text-white hover:bg-white/5"
          >
            Back
          </button>

          <button
            onClick={deleteGoal}
            className="w-full rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-200 hover:bg-red-500/15"
          >
            Delete Goal
          </button>
        </div>

        <p className="text-center text-xs text-white/30">
          Progress daily • Achieve faster
        </p>
      </div>
    </main>
  );
}
