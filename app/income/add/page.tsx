"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function AddIncomePage() {
  const router = useRouter();

  const [amount, setAmount] = useState("");
  const [source, setSource] = useState("Salary");
  const [note, setNote] = useState("");

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const check = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) router.push("/login");
    };
    check();
  }, [router]);

  const save = async () => {
    setMsg("");

    if (!amount || Number(amount) <= 0) {
      setMsg("Enter a valid amount.");
      return;
    }

    setLoading(true);

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (!user) {
      setLoading(false);
      router.push("/login");
      return;
    }

    const { error } = await supabase.from("transactions").insert([
      {
        user_id: user.id,
        type: "income",
        amount: Number(amount),
        category: source,
        note: note.trim() ? note.trim() : null,
      },
    ]);

    setLoading(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    router.push("/dashboard");
  };

  return (
    <main className="min-h-screen bg-[#0B0B0C] text-white p-6 flex items-center justify-center">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
        <p className="text-xs tracking-[0.35em] text-white/50">ADD INCOME</p>

        <div className="mt-5 space-y-3">
          <input
            className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm"
            placeholder="Amount ₹"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <select
            className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm"
            value={source}
            onChange={(e) => setSource(e.target.value)}
          >
            <option>Salary</option>
            <option>Business</option>
            <option>Freelance</option>
            <option>Other</option>
          </select>

          <input
            className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm"
            placeholder="Note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          {msg ? (
            <p className="text-xs text-red-400 border border-red-500/20 bg-red-500/10 rounded-2xl px-4 py-2">
              {msg}
            </p>
          ) : null}

          <button
            onClick={save}
            disabled={loading}
            className="w-full rounded-2xl bg-white text-black px-4 py-3 text-sm font-medium"
          >
            {loading ? "Saving..." : "Save Income"}
          </button>

          <a
            href="/dashboard"
            className="block text-center text-xs text-white/50 hover:text-white/80 pt-2"
          >
            ← Back
          </a>
        </div>
      </div>
    </main>
  );
}
