"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function AddBorrowedPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [type, setType] = useState<"borrowed" | "lent">("borrowed");
  const [personName, setPersonName] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [note, setNote] = useState("");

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

    const amt = Number(amount);

    if (!personName.trim()) {
      setErrorMsg("Enter person name.");
      return;
    }

    if (!amount || Number.isNaN(amt) || amt <= 0) {
      setErrorMsg("Enter a valid amount.");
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

    const { error } = await supabase.from("loans").insert([
      {
        user_id: user.id,
        type,
        person_name: personName.trim(),
        amount: amt,
        due_date: dueDate ? dueDate : null,
        status: "pending",
        note: note.trim() || null,
      },
    ]);

    setSaving(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    router.push("/borrowed");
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
            ADD ENTRY
          </p>
          <h1 className="mt-3 text-2xl font-semibold">Borrowed / Lent</h1>
          <p className="mt-2 text-sm text-white/60">
            Track pending money cleanly.
          </p>
        </div>

        {/* Tabs */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-3 shadow-2xl flex gap-2">
          <button
            onClick={() => setType("borrowed")}
            className={`flex-1 rounded-2xl px-4 py-3 text-sm font-medium transition ${
              type === "borrowed"
                ? "bg-white text-black"
                : "border border-white/10 text-white/80 hover:bg-white/5"
            }`}
          >
            Borrowed
          </button>

          <button
            onClick={() => setType("lent")}
            className={`flex-1 rounded-2xl px-4 py-3 text-sm font-medium transition ${
              type === "lent"
                ? "bg-white text-black"
                : "border border-white/10 text-white/80 hover:bg-white/5"
            }`}
          >
            Lent
          </button>
        </div>

        {/* Form */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl space-y-4">
          <div>
            <p className="text-xs tracking-[0.35em] text-white/50">PERSON</p>
            <input
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              placeholder="Person name"
              className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-white/25"
            />
          </div>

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

          <div>
            <p className="text-xs tracking-[0.35em] text-white/50">DUE DATE</p>
            <input
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              type="date"
              className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-white/25"
            />
          </div>

          <div>
            <p className="text-xs tracking-[0.35em] text-white/50">NOTE</p>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional note"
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
            {saving ? "Saving..." : "Save Entry"}
          </button>

          <button
            onClick={() => router.push("/borrowed")}
            className="w-full rounded-2xl border border-white/15 px-4 py-3 text-sm font-medium text-white hover:bg-white/5"
          >
            Back
          </button>
        </div>

        <p className="text-center text-xs text-white/30">
          Borrowed tracker • Clean & simple
        </p>
      </div>
    </main>
  );
}
