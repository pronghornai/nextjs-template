"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";

const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

interface Split {
  total: number;
  shares: number[];
}

export default function SplitPage() {
  const [bill, setBill] = useState("");
  const [tip, setTip] = useState("18");
  const [people, setPeople] = useState("2");
  const [error, setError] = useState<string | null>(null);
  const [split, setSplit] = useState<Split | null>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    setSplit(null);
    const amount = Number(bill);
    const percent = Number(tip);
    const count = Number(people);
    if (bill.trim() === "" || !Number.isFinite(amount) || amount <= 0 || amount > 100_000) {
      setError("Enter a bill between $0.01 and $100,000.");
      return;
    }
    if (tip.trim() === "" || !Number.isFinite(percent) || percent < 0 || percent > 100) {
      setError("Enter a tip from 0 to 100 percent.");
      return;
    }
    if (!Number.isInteger(count) || count < 1 || count > 50) {
      setError("Enter a whole number of people, from 1 to 50.");
      return;
    }
    setError(null);
    const total = Math.round(amount * 100 * (1 + percent / 100));
    // Whole cents: the first few people pay one more, so the shares add up to the total.
    const base = Math.floor(total / count);
    const extra = total - base * count;
    setSplit({ total, shares: Array.from({ length: count }, (_, i) => base + (i < extra ? 1 : 0)) });
  }

  const field = "mt-1 w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700";

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-6 px-6 py-16 font-sans">
      <Link href="/" className="text-sm underline">
        ← Home
      </Link>
      <h1 className="text-3xl font-semibold tracking-tight">Split the bill</h1>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <label className="text-sm font-medium">
          Bill ($)
          <input value={bill} onChange={(e) => setBill(e.target.value)} inputMode="decimal" className={field} />
        </label>
        <label className="text-sm font-medium">
          Tip (%)
          <input value={tip} onChange={(e) => setTip(e.target.value)} inputMode="decimal" className={field} />
        </label>
        <label className="text-sm font-medium">
          People
          <input value={people} onChange={(e) => setPeople(e.target.value)} inputMode="numeric" className={field} />
        </label>
        {error !== null && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <button type="submit" className="rounded-lg bg-foreground px-4 py-2 font-medium text-background">
          Split it
        </button>
      </form>
      {split !== null && (
        <section aria-label="Result" className="rounded-lg border border-zinc-300 p-4 dark:border-zinc-700">
          <p className="font-medium">Total with tip: {usd(split.total)}</p>
          <ul className="mt-2 text-sm">
            {split.shares.map((share, i) => (
              <li key={i}>
                Person {i + 1}: {usd(share)}
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
