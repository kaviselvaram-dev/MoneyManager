"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { getUniqueSarcasticTip } from "@/lib/sarcasticTips";

type Txn = {
  id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  note: string | null;
  created_at: string;
};

export default function DashboardPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [dailyLimit, setDailyLimit] = useState<number>(320);

  const [loading, setLoading] = useState(true);
  const [txns, setTxns] = useState<Txn[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  const todayRange = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    return {
      startISO: start.toISOString(),
      endISO: end.toISOString(),
    };
  }, []);

  const loadDashboard = async () => {
    setErrorMsg("");
    setLoading(true);

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (!user) {
      router.push("/login");
      return;
    }

    setEmail(user.email ?? "");

    // Load / create profile (daily limit)
    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("daily_limit")
      .eq("user_id", user.id)
      .single();

    if (profileError || !profileData) {
      const { error: insertError } = await supabase
        .from("profiles")
        .insert([{ user_id: user.id, daily_limit: 320 }]);

      if (insertError) {
        setErrorMsg(insertError.message);
      }

      setDailyLimit(320);
    } else {
      setDailyLimit(Number(profileData.daily_limit));
    }

    // Load today's transactions
    const { data, error } = await supabase
      .from("transactions")
      .select("id,type,amount,category,note,created_at")
      .gte("created_at", todayRange.startISO)
      .lte("created_at", todayRange.endISO)
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
      return;
    }

    setTxns((data as Txn[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const todayIncome = useMemo(() => {
    return txns
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }, [txns]);

  const todaySpent = useMemo(() => {
    return txns
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }, [txns]);

  const remaining = useMemo(() => {
    const r = dailyLimit - todaySpent;
    return r < 0 ? 0 : r;
  }, [todaySpent, dailyLimit]);

  const topCategoryToday = useMemo(() => {
    const map: Record<string, number> = {};

    txns
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + Number(t.amount);
      });

    const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]);
    return sorted.length > 0 ? sorted[0][0] : undefined;
  }, [txns]);

  const sarcasticTip = useMemo(() => {
    return getUniqueSarcasticTip({
      dailyLimit,
      spent: todaySpent,
      topCategory: topCategoryToday,
    });
  }, [dailyLimit, todaySpent, topCategoryToday]);

  const logout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#0B0B0C] text-white flex items-center justify-center p-6">
        <p className="text-sm text-white/60">Loading dashboard...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0B0B0C] text-white p-6">
      <div className="mx-auto w-full max-w-md space-y-4">
        {/* Header */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs tracking-[0.35em] text-white/50">DASHBOARD</p>
            <p className="mt-2 text-sm text-white/60">Logged in as</p>
            <p className="text-sm font-medium truncate">{email}</p>
          </div>

          <button
            onClick={logout}
            className="rounded-2xl border border-white/15 px-4 py-2 text-xs text-white/80 hover:bg-white/5"
          >
            Logout
          </button>
        </div>

        {/* Daily limit card */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
          <p className="text-xs tracking-[0.35em] text-white/50">TODAY LIMIT</p>
          <h2 className="mt-3 text-4xl font-semibold">₹{dailyLimit}</h2>

          <div className="mt-4 rounded-2xl border border-white/10 bg-black/30 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-white/50">Spent</p>
              <p className="text-lg font-semibold">₹{todaySpent}</p>
            </div>

            <div className="text-right">
              <p className="text-xs text-white/50">Remaining</p>
              <p className="text-lg font-semibold">₹{remaining}</p>
            </div>
          </div>

          <div className="mt-3 rounded-2xl border border-white/10 bg-black/30 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-white/50">Income today</p>
              <p className="text-lg font-semibold">₹{todayIncome}</p>
            </div>

            <div className="text-right">
              <p className="text-xs text-white/50">Transactions</p>
              <p className="text-lg font-semibold">{txns.length}</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <a
              href="/expense/add"
              className="rounded-2xl bg-white text-black px-4 py-3 text-center text-sm font-medium hover:opacity-90"
            >
              + Expense
            </a>

            <a
              href="/income/add"
              className="rounded-2xl border border-white/15 px-4 py-3 text-center text-sm font-medium text-white hover:bg-white/5"
            >
              + Income
            </a>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <a
              href="/transactions"
              className="rounded-2xl border border-white/15 px-4 py-3 text-center text-sm font-medium text-white hover:bg-white/5"
            >
              History
            </a>

            <a
              href="/settings"
              className="rounded-2xl border border-white/15 px-4 py-3 text-center text-sm font-medium text-white hover:bg-white/5"
            >
              Daily Limit
            </a>
          </div>
        </div>

        {/* Navigation shortcuts */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl">
          <p className="text-xs tracking-[0.35em] text-white/50">PAGES</p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <a
              href="/insights"
              className="rounded-2xl border border-white/15 px-4 py-3 text-center text-sm font-medium text-white hover:bg-white/5"
            >
              Insights
            </a>

            <a
              href="/budget"
              className="rounded-2xl border border-white/15 px-4 py-3 text-center text-sm font-medium text-white hover:bg-white/5"
            >
              Budget
            </a>

            <a
              href="/bills"
              className="rounded-2xl border border-white/15 px-4 py-3 text-center text-sm font-medium text-white hover:bg-white/5"
            >
              Bills
            </a>

            <a
              href="/goals"
              className="rounded-2xl border border-white/15 px-4 py-3 text-center text-sm font-medium text-white hover:bg-white/5"
            >
              Goals
            </a>

            <a
              href="/borrowed"
              className="rounded-2xl border border-white/15 px-4 py-3 text-center text-sm font-medium text-white hover:bg-white/5"
            >
              Borrowed / Lent
            </a>

            <a
              href="/reports"
              className="rounded-2xl border border-white/15 px-4 py-3 text-center text-sm font-medium text-white hover:bg-white/5"
            >
              Export Report
            </a>
          </div>

          <p className="mt-4 text-xs text-white/40 leading-relaxed">
            These pages are part of your launch roadmap. We will build them one
            by one.
          </p>
        </div>

        {/* Insight */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl">
          <p className="text-xs tracking-[0.35em] text-white/50">INSIGHT</p>

          {errorMsg ? (
            <p className="mt-2 text-sm text-red-400">{errorMsg}</p>
          ) : (
            <p className="mt-2 text-sm text-white/60 leading-relaxed">
              {sarcasticTip}
            </p>
          )}
        </div>

        {/* Recent list */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl">
          <p className="text-xs tracking-[0.35em] text-white/50">
            TODAY ACTIVITY
          </p>

          {txns.length === 0 ? (
            <p className="mt-3 text-sm text-white/60">
              No transactions today. Add your first entry.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {txns.slice(0, 5).map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-white/10 bg-black/30 p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {t.category}
                      {t.note ? (
                        <span className="text-white/40 font-normal">
                          {" "}
                          • {t.note}
                        </span>
                      ) : null}
                    </p>
                    <p className="text-xs text-white/40">
                      {new Date(t.created_at).toLocaleTimeString()}
                    </p>
                  </div>

                  <p className="text-sm font-semibold">
                    {t.type === "income" ? "+" : "-"}₹{Number(t.amount)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="text-center text-xs text-white/30">
          Minimal UI • Private • Built for daily use
        </p>
      </div>
    </main>
  );
}
