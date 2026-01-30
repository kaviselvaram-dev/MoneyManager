"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import Coin3D from "@/components/ui/Coin3D";


export default function HomePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const check = async () => {
      const { data } = await supabase.auth.getUser();
      setIsLoggedIn(!!data.user);
      setLoading(false);
    };
    check();
  }, []);

  const go = (path: string) => router.push(path);

  return (
    <main className="min-h-screen bg-[#070708] text-white relative overflow-hidden">
      {/* Soft luxury glow (no neon) */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -left-32 h-[420px] w-[420px] rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-[520px] w-[520px] rounded-full bg-white/5 blur-3xl" />
      </div>

      <div className="relative z-10 px-6 py-8">
        {/* Top bar */}
        <div className="mx-auto w-full max-w-5xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl border border-white/10 bg-white/5 flex items-center justify-center shadow-2xl">
              <span className="text-sm font-semibold tracking-wide">AI</span>
            </div>
            <div>
              <p className="text-xs tracking-[0.35em] text-white/40">
                AI MONEY MANAGER
              </p>
              <p className="text-sm text-white/70">Minimal • Private • Smart</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {loading ? (
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/60">
                Checking...
              </div>
            ) : isLoggedIn ? (
              <button
                onClick={() => go("/dashboard")}
                className="rounded-2xl bg-white text-black px-4 py-2 text-xs font-medium hover:opacity-90"
              >
                Open Dashboard
              </button>
            ) : (
              <>
                <button
                  onClick={() => go("/login")}
                  className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2 text-xs text-white/80 hover:bg-white/10"
                >
                  Login
                </button>
                <button
                  onClick={() => go("/signup")}
                  className="rounded-2xl bg-white text-black px-4 py-2 text-xs font-medium hover:opacity-90"
                >
                  Signup
                </button>
              </>
            )}
          </div>
        </div>

        {/* Hero */}
        <div className="mx-auto w-full max-w-5xl mt-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* Left text */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 shadow-2xl">
              <span className="h-2 w-2 rounded-full bg-white/70" />
              <p className="text-xs text-white/70">
                Your daily spending limit, automated.
              </p>
            </div>

            <h1 className="text-4xl lg:text-5xl font-semibold leading-tight">
              Spend with control.
              <br />
              Save with confidence.
            </h1>

            <p className="text-sm lg:text-base text-white/60 leading-relaxed max-w-xl">
              AI Money Manager tracks your income and expenses, calculates your
              daily safe-to-spend amount, and helps you build discipline without
              stress. Clean charts, private data, and luxury minimal design.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => go(isLoggedIn ? "/dashboard" : "/signup")}
                className="rounded-2xl bg-white text-black px-5 py-3 text-sm font-medium hover:opacity-90"
              >
                {isLoggedIn ? "Go to Dashboard" : "Start Free"}
              </button>

              <button
                onClick={() => go("/insights")}
                className="rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm text-white/80 hover:bg-white/10"
              >
                View Insights
              </button>
            </div>

            {/* Feature cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4 shadow-2xl">
                <p className="text-xs tracking-[0.35em] text-white/40">LIMIT</p>
                <p className="mt-2 text-sm text-white/70">
                  Daily spend cap that keeps you safe.
                </p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-4 shadow-2xl">
                <p className="text-xs tracking-[0.35em] text-white/40">
                  INSIGHTS
                </p>
                <p className="mt-2 text-sm text-white/70">
                  Charts that show where money leaks.
                </p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-4 shadow-2xl">
                <p className="text-xs tracking-[0.35em] text-white/40">
                  DISCIPLINE
                </p>
                <p className="mt-2 text-sm text-white/70">
                  Simple actions. Big long-term results.
                </p>
              </div>
            </div>
          </div>

          {/* Right REAL 3D Coin */}
          <div className="flex items-center justify-center">
            <div className="relative">
              <div className="pointer-events-none absolute inset-0 rounded-full bg-white/10 blur-3xl" />

              <div className="rounded-[2.5rem] border border-white/10 bg-white/5 shadow-2xl p-6">
                <Coin3D />

                <div className="mt-4 rounded-3xl border border-white/10 bg-black/30 p-5 text-center">
                  <p className="text-xs tracking-[0.35em] text-white/40">
                    TODAY SAFE
                  </p>
                  <p className="mt-2 text-3xl font-semibold">₹320</p>
                  <p className="mt-1 text-xs text-white/50">
                    Your limit updates automatically
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom section */}
        <div className="mx-auto w-full max-w-5xl mt-12 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <p className="text-xs tracking-[0.35em] text-white/40">
                DAILY EXPERIENCE
              </p>
              <p className="mt-2 text-sm text-white/60 leading-relaxed">
                Open it every day. Know your limit. Track spending. Improve
                discipline.
              </p>
            </div>

            <div className="flex gap-3">
              <a
                href="/expense/add"
                className="rounded-2xl bg-white text-black px-5 py-3 text-sm font-medium hover:opacity-90"
              >
                + Add Expense
              </a>
              <a
                href="/income/add"
                className="rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm text-white/80 hover:bg-white/10"
              >
                + Add Income
              </a>
            </div>
          </div>
        </div>

        <p className="mt-10 text-center text-xs text-white/30">
          Luxury minimal UI • Built for daily money discipline
        </p>
      </div>
    </main>
  );
}
