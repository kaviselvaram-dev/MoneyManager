"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

const expenseCategories = [
  "Food",
  "Travel",
  "Shopping",
  "Rent",
  "EMI",
  "Bills",
  "Fuel",
  "Health",
  "Entertainment",
  "Other",
];

const incomeCategories = [
  "Salary",
  "Business",
  "Freelance",
  "Gift",
  "Refund",
  "Other",
];

export default function AddTransactionPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [type, setType] = useState<"expense" | "income">("expense");

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [note, setNote] = useState("");
  const [paymentMode, setPaymentMode] = useState("UPI");
  const [dateTime, setDateTime] = useState(() => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const hh = String(now.getHours()).padStart(2, "0");
    const min = String(now.getMinutes()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
  });

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const categories = useMemo(() => {
    return type === "expense" ? expenseCategories : incomeCategories;
  }, [type]);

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

  useEffect(() => {
    // auto set first category when switching tabs
    setCategory(type === "expense" ? "Food" : "Salary");
  }, [type]);

  const saveTxn = async () => {
    setErrorMsg("");

    const amt = Number(amount);

    if (!amount || Number.isNaN(amt) || amt <= 0) {
      setErrorMsg("Enter a valid amount.");
      return;
    }

    if (!category.trim()) {
      setErrorMsg("Choose a category.");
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

    const createdAt = new Date(dateTime).toISOString();

    const { error } = await supabase.from("transactions").insert([
      {
        user_id: user.id,
        type,
        amount: amt,
        category: category.trim(),
        note: note.trim() || null,
        payment_mode: paymentMode,
        created_at: createdAt,
      },
    ]);

    setSaving(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    router.push("/transactions");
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
        {/* Header */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
          <p className="text-xs tracking-[0.45em] text-white/50">
            ADD TRANSACTION
          </p>
          <h1 className="mt-3 text-2xl font-semibold">New Entry</h1>
          <p className="mt-2 text-sm text-white/60">
            Track every rupee. Stay in control daily.
          </p>
        </div>

        {/* Tabs */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-3 shadow-2xl flex gap-2">
          <button
            onClick={() => setType("expense")}
            className={`flex-1 rounded-2xl px-4 py-3 text-sm font-medium transition ${
              type === "expense"
                ? "bg-white text-black"
                : "border border-white/10 text-white/80 hover:bg-white/5"
            }`}
          >
            Expense
          </button>

          <button
            onClick={() => setType("income")}
            className={`flex-1 rounded-2xl px-4 py-3 text-sm font-medium transition ${
              type === "income"
                ? "bg-white text-black"
                : "border border-white/10 text-white/80 hover:bg-white/5"
            }`}
          >
            Income
          </button>
        </div>

        {/* Form */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl space-y-4">
          {/* Amount */}
          <div>
            <p className="text-xs tracking-[0.35em] text-white/50">AMOUNT</p>
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              type="number"
              placeholder="₹ Amount"
              className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-white/25"
            />
          </div>

          {/* Category */}
          <div>
            <p className="text-xs tracking-[0.35em] text-white/50">CATEGORY</p>

            <div className="mt-3 flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`rounded-2xl px-3 py-2 text-xs border transition ${
                    category === c
                      ? "bg-white text-black border-white"
                      : "border-white/15 text-white/80 hover:bg-white/5"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Or type custom category..."
              className="mt-3 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-white/25"
            />
          </div>

          {/* Note */}
          <div>
            <p className="text-xs tracking-[0.35em] text-white/50">NOTE</p>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional note..."
              className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-white/25"
            />
          </div>

          {/* Payment Mode */}
          <div>
            <p className="text-xs tracking-[0.35em] text-white/50">
              PAYMENT MODE
            </p>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-white/25"
            >
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
              <option value="Bank">Bank</option>
            </select>
          </div>

          {/* Date/Time */}
          <div>
            <p className="text-xs tracking-[0.35em] text-white/50">
              DATE / TIME
            </p>
            <input
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              type="datetime-local"
              className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-white/25"
            />
          </div>

          {/* Error */}
          {errorMsg ? (
            <p className="text-xs text-red-200 border border-red-500/20 bg-red-500/10 rounded-2xl px-4 py-2">
              {errorMsg}
            </p>
          ) : null}

          {/* Actions */}
          <button
            onClick={saveTxn}
            disabled={saving}
            className="w-full rounded-2xl bg-white text-black px-4 py-3 text-sm font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Transaction"}
          </button>

          <button
            onClick={() => router.push("/transactions")}
            className="w-full rounded-2xl border border-white/15 px-4 py-3 text-sm font-medium text-white hover:bg-white/5"
          >
            Back
          </button>
        </div>

        <p className="text-center text-xs text-white/30">
          Minimal • Premium • Daily Habit
        </p>
      </div>
    </main>
  );
}
