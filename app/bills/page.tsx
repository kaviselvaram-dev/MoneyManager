"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

type Bill = {
  id: string;
  name: string;
  amount: number;
  due_day: number;
  is_active: boolean;
  created_at: string;
};

export default function BillsPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [bills, setBills] = useState<Bill[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDay, setDueDay] = useState("1");

  const [saving, setSaving] = useState(false);

  const load = async () => {
    setErrorMsg("");
    setLoading(true);

    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      router.push("/login");
      return;
    }

    const { data, error } = await supabase
      .from("bills")
      .select("id,name,amount,due_day,is_active,created_at")
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
      return;
    }

    setBills((data as Bill[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addBill = async () => {
    setErrorMsg("");

    if (!name.trim()) {
      setErrorMsg("Enter bill name.");
      return;
    }

    if (!amount || Number(amount) <= 0) {
      setErrorMsg("Enter valid amount.");
      return;
    }

    const day = Number(dueDay);
    if (isNaN(day) || day < 1 || day > 31) {
      setErrorMsg("Due day must be 1 to 31.");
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

    const { error } = await supabase.from("bills").insert([
      {
        user_id: user.id,
        name: name.trim(),
        amount: Number(amount),
        due_day: day,
      },
    ]);

    setSaving(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setName("");
    setAmount("");
    setDueDay("1");
    load();
  };

  const deleteBill = async (id: string) => {
    const ok = confirm("Delete this bill?");
    if (!ok) return;

    const { error } = await supabase.from("bills").delete().eq("id", id);
    if (error) {
      alert(error.message);
      return;
    }
    load();
  };

  const totalMonthlyBills = bills.reduce((s, b) => s + Number(b.amount), 0);

  return (
    <main className="min-h-screen bg-[#0B0B0C] text-white p-6">
      <div className="mx-auto w-full max-w-md space-y-4">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
          <p className="text-xs tracking-[0.35em] text-white/50">BILLS</p>
          <h1 className="mt-3 text-2xl font-semibold">Monthly bills</h1>
          <p className="mt-2 text-sm text-white/60">
            Total bills: <span className="text-white">₹{totalMonthlyBills}</span>
          </p>

          <div className="mt-5 space-y-3">
            <input
              className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm"
              placeholder="Bill name (Rent, EMI...)"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <input
              className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm"
              placeholder="Amount ₹"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />

            <input
              className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm"
              placeholder="Due day (1-31)"
              value={dueDay}
              onChange={(e) => setDueDay(e.target.value)}
            />

            {errorMsg ? (
              <p className="text-xs text-red-400 border border-red-500/20 bg-red-500/10 rounded-2xl px-4 py-2">
                {errorMsg}
              </p>
            ) : null}

            <button
              onClick={addBill}
              disabled={saving}
              className="w-full rounded-2xl bg-white text-black px-4 py-3 text-sm font-medium hover:opacity-90 disabled:opacity-50"
            >
              {saving ? "Adding..." : "+ Add Bill"}
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
          <p className="text-xs tracking-[0.35em] text-white/50">LIST</p>

          {loading ? (
            <p className="mt-3 text-sm text-white/60">Loading...</p>
          ) : bills.length === 0 ? (
            <p className="mt-3 text-sm text-white/60">
              No bills yet. Add your first bill above.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {bills.map((b) => (
                <div
                  key={b.id}
                  className="rounded-2xl border border-white/10 bg-black/30 p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{b.name}</p>
                    <p className="text-xs text-white/40">
                      Due on day {b.due_day}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <p className="text-sm font-semibold">₹{Number(b.amount)}</p>
                    <button
                      onClick={() => deleteBill(b.id)}
                      className="rounded-xl border border-white/10 px-3 py-2 text-xs text-white/70 hover:bg-white/5"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-5">
            <a
              href="/dashboard"
              className="block text-center text-xs text-white/50 hover:text-white/80"
            >
              ← Back to dashboard
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
