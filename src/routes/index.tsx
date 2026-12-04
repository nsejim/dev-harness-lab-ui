import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Affordability lab" }, { name: "description", content: "Training app for affordability decisions (toy data)." }, { property: "og:title", content: "Affordability lab" }, { property: "og:description", content: "Training app for affordability decisions (toy data)." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Index,
});

type Input = { monthly_income: number; monthly_debts: number; new_loan_payment: number };
type Expected = { decision: string; ratio: number | null; reasons: string[] };
type Case = { id: string; input: Input; expected: Expected };
type Result = { decision: string; ratio: number | null; reasons: string[]; explanation: string };

const API = (import.meta.env["VITE_API_URL"] as string | undefined)?.replace(/\/$/, "") || "";
const LIVE = API !== "";

const badge: Record<string, string> = {
  approve: "bg-emerald-100 text-emerald-800 ring-emerald-300",
  decline: "bg-rose-100 text-rose-800 ring-rose-300",
  refer: "bg-amber-100 text-amber-800 ring-amber-300",
};

function Index() {
  const [cases, setCases] = useState<Case[]>([]);
  const [decisions, setDecisions] = useState<Record<string, Result>>({});
  const [caseId, setCaseId] = useState("");
  const [f, setF] = useState({ income: "", debts: "", payment: "" });
  const [result, setResult] = useState<Result | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(LIVE ? `${API}/cases` : "/mock/cases.json");
        setCases(await r.json());
        if (!LIVE) setDecisions(await (await fetch("/mock/decisions.json")).json());
      } catch {
        setMsg("Could not load reference cases.");
      }
    })();
  }, []);

  const pick = (id: string) => {
    setCaseId(id);
    setResult(null);
    setMsg("");
    const c = cases.find((x) => x.id === id);
    if (c) setF({ income: String(c.input.monthly_income), debts: String(c.input.monthly_debts), payment: String(c.input.new_loan_payment) });
  };

  const edit = (k: keyof typeof f, v: string) => {
    setF((p) => ({ ...p, [k]: v }));
    setCaseId("");
  };

  const input: Input = { monthly_income: Number(f.income), monthly_debts: Number(f.debts), new_loan_payment: Number(f.payment) };
  const matched = cases.find(
    (c) => c.input.monthly_income === input.monthly_income && c.input.monthly_debts === input.monthly_debts && c.input.new_loan_payment === input.new_loan_payment,
  );

  const decide = async () => {
    setMsg("");
    setResult(null);
    if (!LIVE) {
      const id = caseId || (f.income && f.debts && f.payment ? matched?.id : undefined);
      const d = id ? decisions[id] : undefined;
      if (!d) return setMsg("Mock mode: pick a reference case");
      return setResult(d);
    }
    if ([f.income, f.debts, f.payment].some((v) => v === "" || isNaN(Number(v)))) return setMsg("Enter all three numbers.");
    setBusy(true);
    try {
      const r = await fetch(`${API}/decide`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
      if (!r.ok) throw new Error();
      setResult(await r.json());
    } catch {
      setMsg("The API did not return a decision.");
    } finally {
      setBusy(false);
    }
  };

  const field = (k: keyof typeof f, label: string) => (
    <label className="block">
      <span className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</span>
      <input
        data-testid={k}
        type="number"
        inputMode="decimal"
        value={f[k]}
        onChange={(e) => edit(k, e.target.value)}
        className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-slate-900 focus:border-indigo-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-200"
      />
    </label>
  );

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-xl">
        <header className="mb-6 flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Affordability lab</h1>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${LIVE ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-700"}`}>
            {LIVE ? "Live API" : "Mock data"}
          </span>
        </header>
        <p className="mb-6 text-sm text-slate-500">Training tool. Invented rules, toy data.</p>

        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <label className="block">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500">Pick a reference case</span>
            <select
              data-testid="case-select"
              value={caseId}
              onChange={(e) => pick(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900"
            >
              <option value="">— Custom —</option>
              {cases.map((c) => (
                <option key={c.id} value={c.id}>{c.id} (expected: {c.expected.decision})</option>
              ))}
            </select>
          </label>
          {field("income", "Monthly income")}
          {field("debts", "Monthly debts")}
          {field("payment", "New loan payment")}
          <button
            data-testid="decide"
            onClick={decide}
            disabled={busy}
            className="w-full rounded-md bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {busy ? "Deciding…" : "Decide"}
          </button>
          {msg && <p role="alert" className="text-sm text-rose-700">{msg}</p>}
        </section>

        {result && (
          <section className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <span data-testid="decision" className={`rounded-full px-3 py-1 text-sm font-bold uppercase ring-1 ${badge[result.decision] ?? "bg-slate-100 text-slate-800 ring-slate-300"}`}>
                {result.decision}
              </span>
              <span className="text-right">
                <span className="block text-xs uppercase tracking-wider text-slate-500">Ratio</span>
                <span data-testid="ratio" className="font-mono text-2xl font-semibold text-slate-900">
                  {result.ratio == null ? "—" : `${(result.ratio * 100).toFixed(1)}%`}
                </span>
              </span>
            </div>
            <div data-testid="reasons" className="flex flex-wrap gap-2">
              {result.reasons.map((r) => (
                <span key={r} className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs text-slate-700">{r}</span>
              ))}
            </div>
            <p data-testid="explanation" className="text-sm text-slate-700">{result.explanation}</p>
          </section>
        )}
      </div>
    </main>
  );
}
