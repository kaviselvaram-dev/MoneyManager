"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

type Txn = {
  id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  note: string | null;
  created_at: string;
};

function formatDayLabel(dateISO: string) {
  const d = new Date(dateISO);
  return d.toLocaleDateString(undefined, { weekday: "short" });
}

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function endOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

export default function InsightsPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [txns, setTxns] = useState<Txn[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  const [range, setRange] = useState<"7d" | "30d">("7d");

  const dateRange = useMemo(() => {
    const now = new Date();
    const end = endOfDay(now);

    const start = new Date(now);
    start.setDate(start.getDate() - (range === "7d" ? 6 : 29));
    const startFinal = startOfDay(start);

    return {
      startISO: startFinal.toISOString(),
      endISO: end.toISOString(),
    };
  }, [range]);

  const load = async () => {
    setLoading(true);
    setErrorMsg("");

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (!user) {
      router.push("/login");
      return;
    }

    const { data, error } = await supabase
      .from("transactions")
      .select("id,type,amount,category,note,created_at")
      .gte("created_at", dateRange.startISO)
      .lte("created_at", dateRange.endISO)
      .order("created_at", { ascending: true });

    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
      return;
    }

    setTxns((data as Txn[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range]);

  // ----------------------------
  // 1) Daily Trend Chart Data
  // ----------------------------
  const dailyTrend = useMemo(() => {
    const now = new Date();
    const daysCount = range === "7d" ? 7 : 30;

    const days: { date: Date; label: string; expense: number; income: number }[] =
      [];

    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const start = startOfDay(d);
      const end = endOfDay(d);

      const expense = txns
        .filter(
          (t) =>
            t.type === "expense" &&
            new Date(t.created_at) >= start &&
            new Date(t.created_at) <= end
        )
        .reduce((s, t) => s + Number(t.amount), 0);

      const income = txns
        .filter(
          (t) =>
            t.type === "income" &&
            new Date(t.created_at) >= start &&
            new Date(t.created_at) <= end
        )
        .reduce((s, t) => s + Number(t.amount), 0);

      days.push({
        date: start,
        label: start.toLocaleDateString(undefined, {
          day: "2-digit",
          month: "short",
        }),
        expense,
        income,
      });
    }

    return days;
  }, [txns, range]);

  // ----------------------------
  // 2) Category Bar Chart Data
  // ----------------------------
  const categoryBars = useMemo(() => {
    const map = new Map<string, number>();

    txns
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        const key = t.category || "Other";
        map.set(key, (map.get(key) ?? 0) + Number(t.amount));
      });

    const arr = Array.from(map.entries()).map(([category, total]) => ({
      category,
      total,
    }));

    arr.sort((a, b) => b.total - a.total);

    return arr.slice(0, 8);
  }, [txns]);

  // ----------------------------
  // 3) Monthly Pie/Donut Data
  // ----------------------------
  const pieData = useMemo(() => {
    const map = new Map<string, number>();

    txns
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        const key = t.category || "Other";
        map.set(key, (map.get(key) ?? 0) + Number(t.amount));
      });

    const arr = Array.from(map.entries()).map(([name, value]) => ({
      name,
      value,
    }));

    arr.sort((a, b) => b.value - a.value);

    return arr.slice(0, 6);
  }, [txns]);

  // ----------------------------
  // 4) Income vs Expense Totals
  // ----------------------------
  const totals = useMemo(() => {
    const income = txns
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + Number(t.amount), 0);

    const expense = txns
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + Number(t.amount), 0);

    return { income, expense, net: income - expense };
  }, [txns]);

  // ----------------------------
  // Insights text suggestions
  // ----------------------------
  const insights = useMemo(() => {
    const list: string[] = [];

    if (txns.length === 0) {
      return ["No data yet. Add transactions to see insights."];
    }

    const topCat = categoryBars[0];
    if (topCat) {
      list.push(
        `Highest spending category: ${topCat.category} (₹${Math.round(
          topCat.total
        )}).`
      );
    }

    const last7Expense = dailyTrend.reduce((s, d) => s + d.expense, 0);
    const avgDaily = last7Expense / dailyTrend.length;

    list.push(`Average daily spending: ₹${Math.round(avgDaily)}.`);

    const worstDay = [...dailyTrend].sort((a, b) => b.expense - a.expense)[0];
    if (worstDay) {
      list.push(`Highest spend day: ${worstDay.label} (₹${worstDay.expense}).`);
    }

    if (totals.net < 0) {
      list.push(
        `You are spending more than earning in this period. Reduce expenses or increase income.`
      );
    } else {
      list.push(
        `Good balance. Net savings in this period: ₹${Math.round(totals.net)}.`
      );
    }

    return list;
  }, [txns, categoryBars, dailyTrend, totals]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050507] text-white flex items-center justify-center p-6">
        <p className="text-sm text-white/60">Loading insights...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#050507] text-white p-6">
      <div className="mx-auto w-full max-w-6xl space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.45em] text-white/50">
              INSIGHTS
            </p>
            <h1 className="mt-2 text-3xl font-semibold">Analysis</h1>
            <p className="mt-2 text-sm text-white/60">
              Colorful charts + smart suggestions.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => router.push("/dashboard")}
              className="rounded-2xl border border-white/15 px-4 py-2 text-sm text-white/90 hover:bg-white/5"
            >
              Back
            </button>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-1 flex">
              <button
                onClick={() => setRange("7d")}
                className={`rounded-2xl px-4 py-2 text-sm ${
                  range === "7d"
                    ? "bg-white text-black"
                    : "text-white/80 hover:bg-white/5"
                }`}
              >
                7D
              </button>
              <button
                onClick={() => setRange("30d")}
                className={`rounded-2xl px-4 py-2 text-sm ${
                  range === "30d"
                    ? "bg-white text-black"
                    : "text-white/80 hover:bg-white/5"
                }`}
              >
                30D
              </button>
            </div>
          </div>
        </div>

        {errorMsg ? (
          <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-5 text-red-200">
            {errorMsg}
          </div>
        ) : null}

        {/* Summary cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl">
            <p className="text-xs tracking-[0.35em] text-white/50">INCOME</p>
            <p className="mt-2 text-3xl font-semibold text-green-300">
              ₹{Math.round(totals.income)}
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl">
            <p className="text-xs tracking-[0.35em] text-white/50">EXPENSE</p>
            <p className="mt-2 text-3xl font-semibold text-red-300">
              ₹{Math.round(totals.expense)}
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl">
            <p className="text-xs tracking-[0.35em] text-white/50">NET</p>
            <p className="mt-2 text-3xl font-semibold">
              ₹{Math.round(totals.net)}
            </p>
          </div>
        </div>

        {/* Charts grid */}
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Daily trend */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
            <p className="text-xs tracking-[0.35em] text-white/50">
              DAILY TREND
            </p>
            <p className="mt-2 text-sm text-white/60">
              Expense & income movement
            </p>

            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyTrend}>
                  <XAxis dataKey="label" tick={{ fill: "#aaa" }} />
                  <YAxis tick={{ fill: "#aaa" }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="expense"
                    strokeWidth={3}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="income"
                    strokeWidth={3}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Category bar */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
            <p className="text-xs tracking-[0.35em] text-white/50">
              CATEGORY SPEND
            </p>
            <p className="mt-2 text-sm text-white/60">
              Top categories in this range
            </p>

            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryBars}>
                  <XAxis dataKey="category" tick={{ fill: "#aaa" }} />
                  <YAxis tick={{ fill: "#aaa" }} />
                  <Tooltip />
                  <Bar dataKey="total" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Donut */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
            <p className="text-xs tracking-[0.35em] text-white/50">
              MONTHLY SPLIT
            </p>
            <p className="mt-2 text-sm text-white/60">
              Expense distribution (donut)
            </p>

            <div className="mt-4 h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={70}
                    outerRadius={110}
                    paddingAngle={4}
                  >
                    {pieData.map((_, idx) => (
                      <Cell key={idx} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Income vs expense */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
            <p className="text-xs tracking-[0.35em] text-white/50">
              INCOME VS EXPENSE
            </p>
            <p className="mt-2 text-sm text-white/60">
              Quick comparison for this range
            </p>

            <div className="mt-4 h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    { name: "Income", value: totals.income },
                    { name: "Expense", value: totals.expense },
                  ]}
                >
                  <XAxis dataKey="name" tick={{ fill: "#aaa" }} />
                  <YAxis tick={{ fill: "#aaa" }} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[12, 12, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Insights text */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
          <p className="text-xs tracking-[0.35em] text-white/50">
            SMART INSIGHTS
          </p>

          <div className="mt-4 space-y-3">
            {insights.map((text, i) => (
              <div
                key={i}
                className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white/80"
              >
                {text}
              </div>
            ))}
          </div>
        </div>

        <p className="text-center text-xs text-white/30">
          Colorful charts • Premium insights
        </p>
      </div>
    </main>
  );
}
