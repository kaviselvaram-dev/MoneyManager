"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

type Goal = {
  id: string;
  title: string;
  target_amount: number;
  saved_amount: number;
  deadline: string | null;
  created_at: string;
};

export default function GoalsPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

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
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
      return;
    }

    setGoals((data as Goal[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalSaved = useMemo(() => {
    return goals.reduce((s, g) => s + Number(g.saved_amount), 0);
  }, [goals]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050507] text-white flex items-center justify-center p-6">
        <p className="text-sm text-white/60">Loading goals...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#050507] text-white p-6">
      <div className="mx-auto w-full max-w-5xl space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.45em] text-white/50">GOALS</p>
            <h1 className="mt-2 text-3xl font-semibold">Savings Tracker</h1>
            <p className="mt-2 text-sm text-white/60">
              Build goals and track progress daily.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => router.push("/dashboard")}
              className="rounded-2xl border border-white/15 px-4 py-2 text-sm text-white/90 hover:bg-white/5"
            >
              Back
            </button>

            <button
              onClick={() => router.push("/goals/add")}
              className="rounded-2xl bg-white text-black px-4 py-2 text-sm font-medium hover:opacity-90"
            >
              + New Goal
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl">
            <p className="text-xs tracking-[0.35em] text-white/50">TOTAL GOALS</p>
            <p className="mt-2 text-3xl font-semibold">{goals.length}</p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl">
            <p className="text-xs tracking-[0.35em] text-white/50">SAVED</p>
            <p className="mt-2 text-3xl font-semibold text-green-300">
              ₹{Math.round(totalSaved)}
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl">
            <p className="text-xs tracking-[0.35em] text-white/50">DISCIPLINE</p>
            <p className="mt-2 text-3xl font-semibold">Daily</p>
          </div>
        </div>

        {errorMsg ? (
          <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-5 text-red-200">
            {errorMsg}
          </div>
        ) : null}

        {/* List */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl">
          <p className="text-xs tracking-[0.35em] text-white/50">YOUR GOALS</p>

          {goals.length === 0 ? (
            <p className="mt-3 text-sm text-white/60">
              No goals yet. Create your first savings goal.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {goals.map((g) => {
                const target = Number(g.target_amount);
                const saved = Number(g.saved_amount);
                const pct = target > 0 ? Math.min(100, (saved / target) * 100) : 0;

                return (
                  <button
                    key={g.id}
                    onClick={() => router.push(`/goals/${g.id}`)}
                    className="w-full text-left rounded-2xl border border-white/10 bg-black/30 p-4 hover:bg-white/5 transition"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{g.title}</p>
                        <p className="mt-1 text-xs text-white/40">
                          Target: ₹{Math.round(target)} • Saved: ₹{Math.round(saved)}
                          {g.deadline ? ` • Deadline: ${g.deadline}` : ""}
                        </p>
                      </div>

                      <p className="text-sm font-semibold text-white/80">
                        {Math.round(pct)}%
                      </p>
                    </div>

                    <div className="mt-3 h-2 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-white"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <p className="text-center text-xs text-white/30">
          Goals • Progress • Discipline
        </p>
      </div>
    </main>
  );
}
