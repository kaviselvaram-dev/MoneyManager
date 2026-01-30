"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

type Loan = {
  id: string;
  type: "borrowed" | "lent";
  person_name: string;
  amount: number;
  due_date: string | null;
  status: "pending" | "paid";
  note: string | null;
  created_at: string;
};

export default function BorrowedPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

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
      .from("loans")
      .select("id,type,person_name,amount,due_date,status,note,created_at")
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
      return;
    }

    setLoans((data as Loan[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const summary = useMemo(() => {
    const toPay = loans
      .filter((l) => l.type === "borrowed" && l.status === "pending")
      .reduce((s, l) => s + Number(l.amount), 0);

    const toReceive = loans
      .filter((l) => l.type === "lent" && l.status === "pending")
      .reduce((s, l) => s + Number(l.amount), 0);

    const pendingCount = loans.filter((l) => l.status === "pending").length;

    return { toPay, toReceive, pendingCount };
  }, [loans]);

  const markPaid = async (id: string) => {
    const ok = confirm("Mark this as PAID?");
    if (!ok) return;

    const { error } = await supabase
      .from("loans")
      .update({ status: "paid" })
      .eq("id", id);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    load();
  };

  const deleteLoan = async (id: string) => {
    const ok = confirm("Delete this entry?");
    if (!ok) return;

    const { error } = await supabase.from("loans").delete().eq("id", id);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    load();
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050507] text-white flex items-center justify-center p-6">
        <p className="text-sm text-white/60">Loading borrowed...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#050507] text-white p-6">
      <div className="mx-auto w-full max-w-5xl space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.45em] text-white/50">
              BORROWED / LENT
            </p>
            <h1 className="mt-2 text-3xl font-semibold">Money Tracker</h1>
            <p className="mt-2 text-sm text-white/60">
              Track who owes you and who you owe.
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
              onClick={() => router.push("/borrowed/add")}
              className="rounded-2xl bg-white text-black px-4 py-2 text-sm font-medium hover:opacity-90"
            >
              + Add
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl">
            <p className="text-xs tracking-[0.35em] text-white/50">TO PAY</p>
            <p className="mt-2 text-3xl font-semibold text-red-300">
              ₹{Math.round(summary.toPay)}
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl">
            <p className="text-xs tracking-[0.35em] text-white/50">
              TO RECEIVE
            </p>
            <p className="mt-2 text-3xl font-semibold text-green-300">
              ₹{Math.round(summary.toReceive)}
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl">
            <p className="text-xs tracking-[0.35em] text-white/50">PENDING</p>
            <p className="mt-2 text-3xl font-semibold">
              {summary.pendingCount}
            </p>
          </div>
        </div>

        {/* Error */}
        {errorMsg ? (
          <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-5 text-red-200">
            {errorMsg}
          </div>
        ) : null}

        {/* List */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl">
          <p className="text-xs tracking-[0.35em] text-white/50">ENTRIES</p>

          {loans.length === 0 ? (
            <p className="mt-3 text-sm text-white/60">
              No borrowed/lent entries yet.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {loans.map((l) => (
                <div
                  key={l.id}
                  className="rounded-2xl border border-white/10 bg-black/30 p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">
                      {l.person_name}{" "}
                      <span className="text-white/40 font-normal">
                        • {l.type === "lent" ? "Lent" : "Borrowed"}
                      </span>
                    </p>

                    <p className="text-xs text-white/40 mt-1">
                      {l.due_date ? `Due: ${l.due_date}` : "No due date"}
                      {l.note ? ` • ${l.note}` : ""}
                    </p>

                    <p className="text-xs mt-1">
                      <span
                        className={`px-2 py-1 rounded-xl border ${
                          l.status === "paid"
                            ? "border-green-500/30 bg-green-500/10 text-green-200"
                            : "border-yellow-500/30 bg-yellow-500/10 text-yellow-200"
                        }`}
                      >
                        {l.status.toUpperCase()}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <p
                      className={`text-sm font-semibold ${
                        l.type === "lent" ? "text-green-300" : "text-red-300"
                      }`}
                    >
                      ₹{Number(l.amount)}
                    </p>

                    {l.status === "pending" ? (
                      <button
                        onClick={() => markPaid(l.id)}
                        className="rounded-xl border border-white/15 px-3 py-2 text-xs text-white/80 hover:bg-white/5"
                      >
                        Mark Paid
                      </button>
                    ) : null}

                    <button
                      onClick={() => deleteLoan(l.id)}
                      className="rounded-xl border border-white/15 px-3 py-2 text-xs text-white/80 hover:bg-white/5"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="text-center text-xs text-white/30">
          Daily tracker • No confusion • No forgetting
        </p>
      </div>
    </main>
  );
}
