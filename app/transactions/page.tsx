"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

type Txn = {
  id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  note: string | null;
  payment_mode: string | null;
  created_at: string;
};

export default function TransactionsPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [txns, setTxns] = useState<Txn[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  // UI
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | "income" | "expense">(
    "all"
  );

  // Edit modal
  const [editing, setEditing] = useState<Txn | null>(null);
  const [editAmount, setEditAmount] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editNote, setEditNote] = useState("");
  const [editPaymentMode, setEditPaymentMode] = useState("UPI");
  const [savingEdit, setSavingEdit] = useState(false);

  const loadTxns = async () => {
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
      .select("id,type,amount,category,note,payment_mode,created_at")
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
      return;
    }

    setTxns((data as Txn[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    loadTxns();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return txns.filter((t) => {
      const matchType = filterType === "all" ? true : t.type === filterType;

      const matchSearch =
        q.length === 0
          ? true
          : `${t.category} ${t.note ?? ""} ${t.payment_mode ?? ""}`
              .toLowerCase()
              .includes(q);

      return matchType && matchSearch;
    });
  }, [txns, filterType, search]);

  const totalIncome = useMemo(() => {
    return filtered
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }, [filtered]);

  const totalExpense = useMemo(() => {
    return filtered
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }, [filtered]);

  const net = useMemo(() => totalIncome - totalExpense, [totalIncome, totalExpense]);

  const openEdit = (t: Txn) => {
    setEditing(t);
    setEditAmount(String(t.amount));
    setEditCategory(t.category);
    setEditNote(t.note ?? "");
    setEditPaymentMode(t.payment_mode ?? "UPI");
  };

  const closeEdit = () => {
    setEditing(null);
    setEditAmount("");
    setEditCategory("");
    setEditNote("");
    setEditPaymentMode("UPI");
    setErrorMsg("");
  };

  const saveEdit = async () => {
    if (!editing) return;

    setErrorMsg("");

    const amount = Number(editAmount);

    if (!editAmount || Number.isNaN(amount) || amount <= 0) {
      setErrorMsg("Enter valid amount.");
      return;
    }

    if (!editCategory.trim()) {
      setErrorMsg("Category is required.");
      return;
    }

    setSavingEdit(true);

    const { error } = await supabase
      .from("transactions")
      .update({
        amount,
        category: editCategory.trim(),
        note: editNote.trim() || null,
        payment_mode: editPaymentMode,
      })
      .eq("id", editing.id);

    setSavingEdit(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    closeEdit();
    loadTxns();
  };

  const deleteTxn = async (id: string) => {
    const ok = confirm("Delete this transaction?");
    if (!ok) return;

    const { error } = await supabase.from("transactions").delete().eq("id", id);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    loadTxns();
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050507] text-white flex items-center justify-center p-6">
        <p className="text-sm text-white/60">Loading transactions...</p>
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
              TRANSACTIONS
            </p>
            <h1 className="mt-2 text-3xl font-semibold">History</h1>
            <p className="mt-2 text-sm text-white/60">
              Search, filter, edit and delete.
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
              onClick={() => router.push("/transactions/add")}
              className="rounded-2xl bg-white text-black px-4 py-2 text-sm font-medium hover:opacity-90"
            >
              + Add
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl">
            <p className="text-xs tracking-[0.35em] text-white/50">INCOME</p>
            <p className="mt-2 text-3xl font-semibold text-green-300">
              ₹{totalIncome}
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl">
            <p className="text-xs tracking-[0.35em] text-white/50">EXPENSE</p>
            <p className="mt-2 text-3xl font-semibold text-red-300">
              ₹{totalExpense}
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl">
            <p className="text-xs tracking-[0.35em] text-white/50">NET</p>
            <p className="mt-2 text-3xl font-semibold">
              ₹{net}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl space-y-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by category, note, payment..."
            className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-white/25"
          />

          <div className="flex gap-2">
            {(["all", "income", "expense"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`rounded-2xl px-4 py-2 text-sm border ${
                  filterType === t
                    ? "bg-white text-black border-white"
                    : "border-white/15 text-white/80 hover:bg-white/5"
                }`}
              >
                {t.toUpperCase()}
              </button>
            ))}
          </div>

          {errorMsg ? (
            <p className="text-sm text-red-300">{errorMsg}</p>
          ) : null}
        </div>

        {/* List */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl">
          <p className="text-xs tracking-[0.35em] text-white/50">ALL ENTRIES</p>

          {filtered.length === 0 ? (
            <p className="mt-3 text-sm text-white/60">No transactions found.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {filtered.map((t) => (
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
                      {new Date(t.created_at).toLocaleString()}
                      {t.payment_mode ? ` • ${t.payment_mode}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <p
                      className={`text-sm font-semibold ${
                        t.type === "income" ? "text-green-300" : "text-red-300"
                      }`}
                    >
                      {t.type === "income" ? "+" : "-"}₹{Number(t.amount)}
                    </p>

                    <button
                      onClick={() => openEdit(t)}
                      className="rounded-xl border border-white/15 px-3 py-2 text-xs text-white/80 hover:bg-white/5"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => deleteTxn(t.id)}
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
          Luxury minimal UI • Full control
        </p>
      </div>

      {/* Edit Modal */}
      {editing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6">
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0B0B0C] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs tracking-[0.35em] text-white/50">
                  EDIT TRANSACTION
                </p>
                <p className="mt-2 text-sm text-white/60">
                  Update amount, category, note, and payment mode.
                </p>
              </div>

              <button
                onClick={closeEdit}
                className="rounded-2xl border border-white/15 px-3 py-2 text-xs text-white/80 hover:bg-white/5"
              >
                Close
              </button>
            </div>

            <div className="space-y-3">
              <input
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
                type="number"
                placeholder="Amount"
                className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-white/25"
              />

              <input
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                placeholder="Category"
                className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-white/25"
              />

              <input
                value={editNote}
                onChange={(e) => setEditNote(e.target.value)}
                placeholder="Note (optional)"
                className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-white/25"
              />

              <select
                value={editPaymentMode}
                onChange={(e) => setEditPaymentMode(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-white/25"
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="Bank">Bank</option>
              </select>
            </div>

            <button
              onClick={saveEdit}
              disabled={savingEdit}
              className="w-full rounded-2xl bg-white text-black px-4 py-3 text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {savingEdit ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      ) : null}
    </main>
  );
}
