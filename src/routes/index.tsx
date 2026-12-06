import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowUpRight, ArrowRight, Check, ChevronDown, CircleDashed, FlaskConical, Wallet, CreditCard, Plus, ShieldCheck, X, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";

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

// Built from BASE_URL so the mock files resolve both at the domain root (the
// preview) and under a sub-path such as /dev-harness-lab/.
const BASE = import.meta.env.BASE_URL;

const badge: Record<string, string> = {
  approve: "bg-success-soft text-success",
  decline: "bg-destructive-soft text-destructive",
  refer: "bg-warning-soft text-warning",
};

function RatioGraphic({ ratio, decision }: { ratio: number | null; decision?: string }) {
  const tone = decision === "decline" ? "text-destructive" : decision === "refer" ? "text-warning" : "text-primary";
  return (
    <svg viewBox="0 0 260 155" className="mx-auto w-full max-w-64" aria-hidden="true">
      <path d="M 25 130 A 105 105 0 0 1 235 130" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" className="text-muted" />
      {ratio !== null && <path d="M 25 130 A 105 105 0 0 1 235 130" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" pathLength="100" strokeDasharray={`${Math.min(Math.max(ratio * 100, 0), 100)} 100`} className={tone} />}
      <path d="M 46 130 H 52 M 64 72 L 69 77 M 130 46 V 52 M 196 72 L 191 77 M 208 130 H 214" stroke="currentColor" strokeWidth="2" className="text-muted-foreground/40" />
    </svg>
  );
}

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
        const r = await fetch(LIVE ? `${API}/cases` : `${BASE}mock/cases.json`);
        setCases(await r.json());
        if (!LIVE) setDecisions(await (await fetch(`${BASE}mock/decisions.json`)).json());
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

  const field = (k: keyof typeof f, label: string, Icon: typeof Wallet) => (
    <label className="block">
      <span className="mb-2.5 flex items-center gap-2 text-sm font-medium text-foreground"><Icon className="size-4 text-muted-foreground" />{label}</span>
      <div className="relative">
        <input
          data-testid={k}
          type="number"
          inputMode="decimal"
          placeholder="0.00"
          value={f[k]}
          onChange={(e) => edit(k, e.target.value)}
          className="h-13 w-full rounded-md border border-input bg-background/50 px-4 pr-20 font-mono text-base text-foreground transition-colors placeholder:text-muted-foreground/50 focus:border-primary focus:bg-card focus:outline-hidden focus:ring-3 focus:ring-primary/10"
        />
        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">/ month</span>
      </div>
    </label>
  );

  const DecisionIcon = result?.decision === "approve" ? Check : result?.decision === "decline" ? X : Clock3;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-5 sm:px-10">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-md bg-primary text-primary-foreground"><FlaskConical className="size-5" strokeWidth={1.7} /></span>
            <span className="text-base font-bold">Affordability<span className="font-normal text-muted-foreground"> / lab</span></span>
          </div>
          <span className="flex shrink-0 items-center gap-2 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground"><span className="size-1.5 rounded-full bg-primary" />{LIVE ? "Live API" : "Mock data"}</span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-10 pt-10 sm:px-10 sm:pt-14">
        <div className="mb-8 flex items-start justify-between gap-4 sm:mb-10">
          <div>
            <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase text-muted-foreground"><span className="h-px w-5 bg-primary" />Decision workspace</p>
            <h1 className="text-3xl font-semibold sm:text-4xl">Affordability lab<span className="text-primary">.</span></h1>
            <p className="mt-3 text-sm text-muted-foreground">Training tool. Invented rules, toy data.</p>
          </div>
          <span className="hidden items-center gap-2 pt-9 text-xs text-muted-foreground sm:flex"><ShieldCheck className="size-4" />Training environment</span>
        </div>

        <div className="grid items-stretch gap-6 lg:grid-cols-[1.08fr_1fr]">
          <section className="overflow-hidden rounded-lg border border-border bg-card shadow-panel">
            <div className="flex items-center justify-between border-b border-border px-6 py-5 sm:px-8">
              <h2 className="text-base font-semibold">Financial details</h2>
              <span className="font-mono text-xs text-muted-foreground">01 / INPUT</span>
            </div>
            <div className="space-y-6 p-6 sm:p-8">
              <label className="block">
                <span className="mb-2.5 block text-sm font-medium">Pick a reference case</span>
                <div className="relative">
                  <select data-testid="case-select" value={caseId} onChange={(e) => pick(e.target.value)} className="h-12 w-full appearance-none rounded-md border border-input bg-background/50 pl-4 pr-10 text-sm text-foreground focus:border-primary focus:outline-hidden focus:ring-3 focus:ring-primary/10">
                    <option value="">— Custom —</option>
                    {cases.map((c) => <option key={c.id} value={c.id}>{c.id} (expected: {c.expected.decision})</option>)}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-4 top-4 size-4 text-muted-foreground" />
                </div>
              </label>
              <div className="h-px bg-border" />
              {field("income", "Monthly income", Wallet)}
              {field("debts", "Monthly debts", CreditCard)}
              {field("payment", "New loan payment", Plus)}
              <Button data-testid="decide" onClick={decide} disabled={busy} className="h-13 w-full justify-between px-5 text-sm font-semibold shadow-none">
                {busy ? "Deciding…" : "Decide"}<ArrowRight className="size-4" />
              </Button>
              {msg && <p role="alert" className="text-sm text-destructive">{msg}</p>}
            </div>
          </section>

          <section aria-live="polite" className="flex min-h-120 flex-col overflow-hidden rounded-lg border border-border bg-card shadow-panel">
            <div className="flex items-center justify-between border-b border-border px-6 py-5 sm:px-8">
              <h2 className="text-base font-semibold">Decision summary</h2>
              <span className="font-mono text-xs text-muted-foreground">02 / RESULT</span>
            </div>
            {result ? (
              <div className="result-enter flex flex-1 flex-col p-6 sm:p-8">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-muted-foreground">Assessment complete</span>
                  <span data-testid="decision" className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold uppercase ${badge[result.decision] ?? "bg-muted text-foreground"}`}><DecisionIcon className="size-3.5" />{result.decision}</span>
                </div>
                <div className="relative mx-auto my-7 w-full max-w-64">
                  <RatioGraphic ratio={result.ratio} decision={result.decision} />
                  <div className="absolute inset-x-0 bottom-4 text-center">
                    <span data-testid="ratio" className="block font-mono text-4xl font-medium">{result.ratio == null ? "—" : `${(result.ratio * 100).toFixed(1)}%`}</span>
                    <span className="mt-2 block text-xs text-muted-foreground">Debt-to-income ratio</span>
                  </div>
                </div>
                <div className="border-t border-border pt-6">
                  <h3 className="mb-3 text-xs font-semibold uppercase text-muted-foreground">Reason codes</h3>
                  <div data-testid="reasons" className="flex flex-wrap gap-2">
                    {result.reasons.map((r) => <span key={r} className="max-w-full break-all rounded border border-border bg-background px-2.5 py-1.5 font-mono text-[11px] text-muted-foreground">{r}</span>)}
                  </div>
                  <p data-testid="explanation" className="mt-5 text-sm leading-7 text-foreground">{result.explanation}</p>
                </div>
                <div className="mt-auto flex items-center gap-2 pt-8 text-xs text-muted-foreground"><ShieldCheck className="size-3.5" />Training assessment only</div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
                <div className="relative mb-6 w-full max-w-56 opacity-60">
                  <RatioGraphic ratio={null} />
                  <CircleDashed className="absolute bottom-5 left-1/2 size-9 -translate-x-1/2 text-muted-foreground" strokeWidth={1.3} />
                </div>
                <h3 className="text-base font-medium">Awaiting assessment</h3>
                <p className="mt-2 text-sm text-muted-foreground">No decision yet</p>
                <div className="mt-8 flex items-center gap-2 text-xs text-muted-foreground"><span className="size-1.5 rounded-full bg-border" />Ready when you are</div>
              </div>
            )}
          </section>
        </div>
        <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 text-xs text-muted-foreground">
          <span className="flex items-center gap-2"><FlaskConical className="size-3.5" />Toy data. Not financial advice.</span>
          <span className="flex items-center gap-1.5">Affordability lab<ArrowUpRight className="size-3.5" /></span>
        </footer>
      </main>
    </div>
  );
}
