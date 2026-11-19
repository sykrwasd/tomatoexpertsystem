"use client";

import { useEffect, useState } from "react";
import {
  DISEASES,
  RULES,
  SYMPTOMS,
  diseaseById,
  symptomById,
  type DiseaseId,
  type SymptomId,
} from "@/lib/knowledge";
import { ANSWER_CF, FIRING_THRESHOLD, infer, type Answer, type Conclusion } from "@/lib/inference";
import { LeafArt, TomatoLogo } from "./Art";
import {
  Book,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clipboard,
  ExitIcon,
  Gear,
  Home,
  Info,
  Refresh,
  Stethoscope,
} from "./Icons";

type Screen =
  | "splash"
  | "menu"
  | "intro"
  | "question"
  | "processing"
  | "result"
  | "details"
  | "kb"
  | "about"
  | "exit";

const SPLASH_MS = 2400;
const PROCESS_MS = 2200;

const pct = (cf: number) => `${Math.round(cf * 100)}%`;

/* ---------------------------------------------------------------- shell */

function Window({
  title,
  icon,
  right,
  children,
  footer,
}: {
  title: string;
  icon?: React.ReactNode;
  right?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <section className="screen-in flex w-full flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-[0_1px_0_#e4dcc8,0_20px_50px_-20px_rgba(30,42,29,0.25)]">
      <header className="flex items-center gap-3 border-b border-line bg-leaf-soft/70 px-5 py-3.5">
        <span className="text-leaf-dark">{icon}</span>
        <h2 className="flex-1 font-display text-lg font-semibold tracking-tight">{title}</h2>
        {right}
      </header>
      <div className="flex-1 px-5 py-6 sm:px-8 sm:py-8">{children}</div>
      {footer && <footer className="flex items-center justify-between gap-3 border-t border-line px-5 py-4 sm:px-8">{footer}</footer>}
    </section>
  );
}

function Button({
  children,
  onClick,
  variant = "primary",
  disabled,
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  disabled?: boolean;
  className?: string;
}) {
  const styles = {
    primary: "bg-leaf text-white hover:bg-leaf-dark shadow-sm",
    secondary: "border border-line bg-white text-ink hover:border-leaf hover:text-leaf-dark",
    ghost: "text-muted hover:text-ink hover:bg-leaf-soft",
  }[variant];
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf disabled:cursor-not-allowed disabled:opacity-40 ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

function HomeButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Main menu"
      title="Main menu"
      className="rounded-lg p-1.5 text-muted transition hover:bg-white hover:text-ink"
    >
      <Home className="size-5" />
    </button>
  );
}

function CfBar({ cf, tone = "leaf" }: { cf: number; tone?: "leaf" | "tomato" | "muted" }) {
  const color = { leaf: "bg-leaf", tomato: "bg-tomato", muted: "bg-muted/50" }[tone];
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-line/70">
      <div className={`h-full rounded-full ${color} transition-[width] duration-700`} style={{ width: pct(cf) }} />
    </div>
  );
}

/* ------------------------------------------------------------- screens */

function Splash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, SPLASH_MS);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <button
      type="button"
      onClick={onDone}
      className="screen-in flex w-full flex-col items-center gap-8 rounded-2xl border border-line bg-card px-6 py-14 text-center shadow-[0_20px_50px_-20px_rgba(30,42,29,0.25)] sm:flex-row sm:px-12 sm:text-left"
    >
      <TomatoLogo className="size-40 shrink-0 sm:size-48" />
      <div className="flex-1">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-tomato">Knowledge-Based System</p>
        <h1 className="mt-2 font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Tomato Disease Diagnostic Expert System
        </h1>
        <div className="mt-8 h-2.5 w-full max-w-xs overflow-hidden rounded-full bg-line sm:max-w-sm">
          <div className="fill-bar h-full rounded-full bg-leaf" style={{ ["--dur" as string]: `${SPLASH_MS}ms` }} />
        </div>
        <p className="mt-2 text-sm text-muted">Loading knowledge base…</p>
      </div>
    </button>
  );
}

function Menu({ go }: { go: (s: Screen) => void }) {
  const items = [
    { label: "Diagnose Disease", desc: "Answer symptom questions to identify a disease", icon: Stethoscope, to: "intro" as Screen, primary: true },
    { label: "Disease Information", desc: `Browse all ${DISEASES.length} diseases in the knowledge base`, icon: Book, to: "kb" as Screen },
    { label: "About System", desc: "How the rule-based inference works", icon: Info, to: "about" as Screen },
    { label: "Exit", desc: "Close the application", icon: ExitIcon, to: "exit" as Screen },
  ];
  return (
    <Window title="Tomato Disease Diagnostic Expert System" icon={<TomatoLogo className="size-8" />}>
      <div className="relative">
        <LeafArt variant="healthy" className="pointer-events-none absolute -bottom-10 -left-12 size-28 -rotate-45 opacity-15" />
        <LeafArt variant="healthy" className="pointer-events-none absolute -right-10 -top-8 size-24 rotate-[140deg] opacity-15" />
        <nav className="relative mx-auto flex max-w-md flex-col gap-3">
          {items.map(({ label, desc, icon: Icon, to, primary }) => (
            <button
              key={label}
              type="button"
              onClick={() => go(to)}
              className={`group flex items-center gap-4 rounded-xl border px-4 py-3.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf ${
                primary
                  ? "border-leaf bg-leaf text-white hover:bg-leaf-dark"
                  : "border-line bg-white hover:border-leaf hover:bg-leaf-soft/40"
              }`}
            >
              <span className={`grid size-10 place-items-center rounded-lg ${primary ? "bg-white/15" : "bg-leaf-soft text-leaf-dark"}`}>
                <Icon className="size-5" />
              </span>
              <span className="flex-1">
                <span className="block font-medium">{label}</span>
                <span className={`block text-xs ${primary ? "text-white/80" : "text-muted"}`}>{desc}</span>
              </span>
              <ChevronRight className={`size-4 transition group-hover:translate-x-0.5 ${primary ? "text-white/80" : "text-muted"}`} />
            </button>
          ))}
        </nav>
      </div>
    </Window>
  );
}

function Intro({ onStart, onHome }: { onStart: () => void; onHome: () => void }) {
  return (
    <Window title="Diagnose Disease" icon={<Stethoscope className="size-5" />} right={<HomeButton onClick={onHome} />}>
      <div className="flex flex-col items-center py-4 text-center">
        <div className="grid size-20 place-items-center rounded-2xl bg-leaf-soft text-leaf-dark">
          <Clipboard className="size-10" />
        </div>
        <p className="mt-6 max-w-sm text-lg leading-relaxed">
          Answer the following questions about the tomato plant&apos;s symptoms.
        </p>
        <ul className="mt-5 grid gap-2 text-left text-sm text-muted">
          <li className="flex gap-2"><span className="text-leaf">●</span>{SYMPTOMS.length} questions covering leaves, stems, fruit and the whole plant.</li>
          <li className="flex gap-2"><span className="text-leaf">●</span>Choose <b className="text-ink">Not sure</b> if you can&apos;t tell — it counts as partial evidence.</li>
          <li className="flex gap-2"><span className="text-leaf">●</span>Compare your plant with the pictures shown for each symptom.</li>
        </ul>
        <Button onClick={onStart} className="mt-8 px-8">
          Start <ChevronRight className="size-4" />
        </Button>
      </div>
    </Window>
  );
}

const ANSWER_OPTIONS: { value: Answer; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "unsure", label: "Not sure" },
];

function Question({
  index,
  answer,
  onAnswer,
  onBack,
  onNext,
  onHome,
}: {
  index: number;
  answer?: Answer;
  onAnswer: (a: Answer) => void;
  onBack: () => void;
  onNext: () => void;
  onHome: () => void;
}) {
  const s = SYMPTOMS[index];
  const last = index === SYMPTOMS.length - 1;
  return (
    <Window
      title={`Symptom Assessment (${index + 1}/${SYMPTOMS.length})`}
      icon={<TomatoLogo className="size-6" />}
      right={<HomeButton onClick={onHome} />}
      footer={
        <>
          <Button variant="secondary" onClick={onBack}>
            <ChevronLeft className="size-4" /> Back
          </Button>
          <Button onClick={onNext} disabled={!answer}>
            {last ? "Diagnose" : "Next"} <ChevronRight className="size-4" />
          </Button>
        </>
      }
    >
      <div className="-mt-2 mb-6 h-1.5 w-full overflow-hidden rounded-full bg-line/70">
        <div className="h-full rounded-full bg-tomato transition-[width] duration-300" style={{ width: `${((index + 1) / SYMPTOMS.length) * 100}%` }} />
      </div>
      <div key={s.id} className="screen-in">
        <span className="inline-block rounded-full bg-tomato-soft px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-tomato-dark">
          {s.area}
        </span>
        <h3 className="mt-3 font-display text-xl font-semibold leading-snug sm:text-2xl">{s.question}</h3>
        <p className="mt-1.5 text-sm text-muted">{s.hint}</p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4">
          <figure className="rounded-xl border-2 border-tomato/40 bg-tomato-soft/40 p-3">
            <LeafArt variant={s.art} className="mx-auto h-32 w-full sm:h-36" />
            <figcaption className="mt-2 text-center text-xs font-medium text-tomato-dark">Symptom</figcaption>
          </figure>
          <figure className="rounded-xl border-2 border-line bg-white p-3">
            <LeafArt variant={s.art === "gray" || s.art === "fruit" ? "fruitHealthy" : "healthy"} className="mx-auto h-32 w-full sm:h-36" />
            <figcaption className="mt-2 text-center text-xs font-medium text-muted">Healthy</figcaption>
          </figure>
        </div>

        <fieldset className="mt-6">
          <legend className="sr-only">Your answer</legend>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {ANSWER_OPTIONS.map((o) => {
              const checked = answer === o.value;
              return (
                <label
                  key={o.value}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-3 py-3 text-sm font-medium transition has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-leaf ${
                    checked ? "border-leaf bg-leaf-soft text-leaf-dark" : "border-line bg-white hover:border-leaf/50"
                  }`}
                >
                  <input
                    type="radio"
                    name={`q-${s.id}`}
                    value={o.value}
                    checked={checked}
                    onChange={() => onAnswer(o.value)}
                    className="sr-only"
                  />
                  <span className={`grid size-4 place-items-center rounded-full border-2 ${checked ? "border-leaf" : "border-muted/50"}`}>
                    {checked && <span className="size-2 rounded-full bg-leaf" />}
                  </span>
                  {o.label}
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>
    </Window>
  );
}

function Cog({ size, className }: { size: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true">
      <g className={className?.includes("rev") ? "spin-rev" : "spin-slow"}>
        <circle cx="50" cy="50" r="36" fill="none" stroke="currentColor" strokeWidth="14" strokeDasharray="14.1 14.1" />
        <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="6" />
        <circle cx="50" cy="50" r="11" fill="none" stroke="currentColor" strokeWidth="6" />
      </g>
    </svg>
  );
}

function Processing({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, PROCESS_MS);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <Window title="Diagnosing…" icon={<Gear className="size-5" />}>
      <div className="flex flex-col items-center py-6 text-center" role="status" aria-live="polite">
        <div className="relative h-32 w-44 text-leaf">
          <Cog size={96} className="absolute left-2 top-0" />
          <Cog size={64} className="rev absolute bottom-0 right-2 text-tomato" />
        </div>
        <p className="mt-6 max-w-sm leading-relaxed">
          Analysing your answers using rule-based inference
          <br />
          <span className="text-muted">(Forward Chaining &amp; Certainty Factor)…</span>
        </p>
        <div className="mt-6 h-2.5 w-full max-w-xs overflow-hidden rounded-full bg-line">
          <div className="fill-bar h-full rounded-full bg-leaf" style={{ ["--dur" as string]: `${PROCESS_MS}ms` }} />
        </div>
      </div>
    </Window>
  );
}

function Result({
  results,
  onDetails,
  onNew,
  onHome,
}: {
  results: Conclusion[];
  onDetails: (id: DiseaseId) => void;
  onNew: () => void;
  onHome: () => void;
}) {
  const [showTrace, setShowTrace] = useState(false);
  const top = results[0];

  if (!top) {
    return (
      <Window title="Diagnosis Result" icon={<CheckCircle className="size-5" />} right={<HomeButton onClick={onHome} />}
        footer={<><span /><Button onClick={onNew}><Refresh className="size-4" /> New Diagnosis</Button></>}>
        <div className="flex flex-col items-center py-6 text-center">
          <LeafArt variant="healthy" className="size-32" />
          <h3 className="mt-4 font-display text-2xl font-semibold">No disease identified</h3>
          <p className="mt-2 max-w-sm text-muted">
            None of the rules in the knowledge base fired. The plant may be healthy, or its symptoms may be caused by a condition not covered by this system (e.g., nutrient deficiency, pests).
          </p>
        </div>
      </Window>
    );
  }

  const d = diseaseById(top.disease);
  const others = results.slice(1);

  return (
    <Window
      title="Diagnosis Result"
      icon={<CheckCircle className="size-5" />}
      right={<HomeButton onClick={onHome} />}
      footer={
        <>
          <Button variant="secondary" onClick={onNew}>
            <Refresh className="size-4" /> New Diagnosis
          </Button>
          <Button onClick={() => onDetails(d.id)}>
            View Details <ChevronRight className="size-4" />
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="mx-auto shrink-0 rounded-2xl border border-line bg-leaf-soft/50 p-3 sm:mx-0">
          <LeafArt variant={d.art} className="size-36" />
        </div>
        <div className="flex-1">
          <p className="text-sm text-muted">Most likely disease</p>
          <h3 className="font-display text-3xl font-semibold tracking-tight">{d.name}</h3>
          <p className="text-sm italic text-muted">{d.pathogen}</p>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-sm font-medium">Certainty</span>
            <span className="font-mono text-lg font-semibold text-leaf-dark">
              {top.cf.toFixed(2)} <span className="text-sm text-muted">({pct(top.cf)})</span>
            </span>
          </div>
          <CfBar cf={top.cf} />
        </div>
      </div>

      {others.length > 0 && (
        <div className="mt-7">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted">Other possibilities</h4>
          <ul className="mt-3 grid gap-2.5">
            {others.map((c) => (
              <li key={c.disease}>
                <button type="button" onClick={() => onDetails(c.disease)} className="grid w-full grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 rounded-lg px-2 py-1.5 text-left text-sm transition hover:bg-leaf-soft/50">
                  <span>{diseaseById(c.disease).name}</span>
                  <span className="font-mono text-muted">{pct(c.cf)}</span>
                  <span className="col-span-2"><CfBar cf={c.cf} tone="muted" /></span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 rounded-xl border border-line bg-paper/60">
        <button
          type="button"
          onClick={() => setShowTrace((v) => !v)}
          aria-expanded={showTrace}
          className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium"
        >
          How was this concluded?
          <ChevronRight className={`size-4 transition ${showTrace ? "rotate-90" : ""}`} />
        </button>
        {showTrace && (
          <div className="border-t border-line px-4 py-3 text-sm">
            {results.map((c) => (
              <div key={c.disease} className="mb-3 last:mb-0">
                <p className="font-medium">{diseaseById(c.disease).name}</p>
                <ul className="mt-1 grid gap-1 font-mono text-xs text-muted">
                  {c.fired.map((f) => (
                    <li key={f.rule.id}>
                      <span className="text-tomato-dark">{f.rule.id}</span>: IF {f.rule.if.join(" ∧ ")} (CF {f.premiseCf.toFixed(2)}) × {f.rule.cf} = {f.ruleCf.toFixed(2)} → combined {f.cfBefore.toFixed(2)} ⇒ <b className="text-ink">{f.cfAfter.toFixed(2)}</b>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </Window>
  );
}

function Details({ id, onBack, onHome }: { id: DiseaseId; onBack: () => void; onHome: () => void }) {
  const d = diseaseById(id);
  const rules = RULES.filter((r) => r.then === id);
  return (
    <Window
      title="Disease Information"
      icon={<Book className="size-5" />}
      right={<HomeButton onClick={onHome} />}
      footer={
        <Button variant="secondary" onClick={onBack}>
          <ChevronLeft className="size-4" /> Back
        </Button>
      }
    >
      <div className="flex flex-col gap-6 sm:flex-row">
        <div className="mx-auto shrink-0 self-start rounded-2xl border border-line bg-leaf-soft/50 p-3 sm:mx-0">
          <LeafArt variant={d.art} className="size-36" />
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-3xl font-semibold tracking-tight">{d.name}</h3>
            <span className="rounded-full bg-tomato-soft px-2.5 py-0.5 text-xs font-semibold text-tomato-dark">{d.type}</span>
          </div>
          <p className="text-sm italic text-muted">{d.pathogen}</p>

          <h4 className="mt-5 text-sm font-semibold">Description</h4>
          <p className="mt-1 text-sm leading-relaxed">{d.description}</p>

          <h4 className="mt-5 text-sm font-semibold">Key symptoms</h4>
          <ul className="mt-1.5 grid gap-1 text-sm">
            {d.symptoms.map((s) => (
              <li key={s} className="flex gap-2"><span className="text-tomato">•</span>{s}</li>
            ))}
          </ul>

          <h4 className="mt-5 text-sm font-semibold">Treatment / Control</h4>
          <ul className="mt-1.5 grid gap-1.5 text-sm">
            {d.treatment.map((t) => (
              <li key={t} className="flex gap-2"><span className="mt-0.5 text-leaf"><CheckCircle className="size-4" /></span>{t}</li>
            ))}
          </ul>

          <details className="mt-5 rounded-xl border border-line bg-paper/60 px-4 py-3 text-sm">
            <summary className="cursor-pointer font-medium">Rules in the knowledge base ({rules.length})</summary>
            <ul className="mt-2 grid gap-1.5 text-xs">
              {rules.map((r) => (
                <li key={r.id}>
                  <span className="font-mono text-tomato-dark">{r.id}</span>: IF{" "}
                  {r.if.map((s, i) => (
                    <span key={s}>{i > 0 && <b> AND </b>}<span className="text-muted">{symptomById(s).question.replace(/\?$/, "").replace(/^(Are|Is|Do|Does) (there )?/, "")}</span></span>
                  ))}{" "}
                  THEN {d.name} <span className="font-mono">(CF {r.cf})</span>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </Window>
  );
}

function KnowledgeBase({ onOpen, onHome }: { onOpen: (id: DiseaseId) => void; onHome: () => void }) {
  return (
    <Window title={`Disease Information (All)`} icon={<Book className="size-5" />} right={<HomeButton onClick={onHome} />}
      footer={<Button variant="secondary" onClick={onHome}><ChevronLeft className="size-4" /> Main Menu</Button>}>
      <p className="mb-4 text-sm text-muted">{DISEASES.length} tomato diseases covered by the knowledge base.</p>
      <ul className="grid gap-2.5 sm:grid-cols-2">
        {DISEASES.map((d) => (
          <li key={d.id}>
            <button
              type="button"
              onClick={() => onOpen(d.id)}
              className="group flex w-full items-center gap-3 rounded-xl border border-line bg-white px-3 py-2.5 text-left transition hover:border-leaf hover:bg-leaf-soft/40"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-leaf-soft/60">
                <LeafArt variant={d.art} className="size-10" />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-medium">{d.name}</span>
                <span className="block text-xs text-muted">{d.type}</span>
              </span>
              <ChevronRight className="size-4 text-muted transition group-hover:translate-x-0.5" />
            </button>
          </li>
        ))}
      </ul>
    </Window>
  );
}

function About({ onHome }: { onHome: () => void }) {
  return (
    <Window title="About System" icon={<Info className="size-5" />} right={<HomeButton onClick={onHome} />}
      footer={<Button variant="secondary" onClick={onHome}><ChevronLeft className="size-4" /> Main Menu</Button>}>
      <div className="grid gap-5 text-sm leading-relaxed">
        <p>
          The <b>Tomato Disease Diagnostic Expert System</b> is a knowledge-based system that identifies common tomato diseases from observed symptoms. It was built for <b>ISP543 – Knowledge Based Systems</b>.
        </p>
        <dl className="grid grid-cols-3 gap-3 text-center">
          {[
            [DISEASES.length, "Diseases"],
            [SYMPTOMS.length, "Symptoms"],
            [RULES.length, "Rules"],
          ].map(([n, l]) => (
            <div key={l} className="rounded-xl bg-leaf-soft/60 py-3">
              <dt className="sr-only">{l}</dt>
              <dd className="font-display text-2xl font-semibold text-leaf-dark">{n}</dd>
              <dd className="text-xs text-muted">{l}</dd>
            </div>
          ))}
        </dl>
        <div>
          <h4 className="font-semibold">Inference method</h4>
          <p className="mt-1 text-muted">
            <b className="text-ink">Forward chaining</b>: every answer becomes a fact. The engine scans the rule base and fires each rule whose premises (combined with AND = minimum) reach a certainty of at least {FIRING_THRESHOLD}.
          </p>
        </div>
        <div>
          <h4 className="font-semibold">Certainty factors</h4>
          <p className="mt-1 text-muted">
            Answer certainty: Yes = {ANSWER_CF.yes.toFixed(1)}, Not sure = {ANSWER_CF.unsure.toFixed(1)}, No = {ANSWER_CF.no.toFixed(1)}.
            A fired rule contributes CF<sub>premise</sub> × CF<sub>rule</sub>. Multiple rules for the same disease are combined with:
          </p>
          <p className="mt-2 rounded-lg bg-paper px-3 py-2 text-center font-mono text-xs">CF<sub>combined</sub> = CF<sub>1</sub> + CF<sub>2</sub> × (1 − CF<sub>1</sub>)</p>
        </div>
        <p className="rounded-xl border border-tomato/30 bg-tomato-soft/50 px-4 py-3 text-xs text-tomato-dark">
          This system is an educational aid. For serious outbreaks, confirm the diagnosis with an agricultural extension officer or plant pathology lab.
        </p>
      </div>
    </Window>
  );
}

function Goodbye({ onRestart }: { onRestart: () => void }) {
  return (
    <section className="screen-in flex w-full flex-col items-center rounded-2xl border border-line bg-card px-6 py-14 text-center">
      <TomatoLogo className="size-24 opacity-80" />
      <h2 className="mt-4 font-display text-2xl font-semibold">Thank you for using the system</h2>
      <p className="mt-1 text-sm text-muted">You can safely close this tab.</p>
      <Button variant="secondary" onClick={onRestart} className="mt-6">
        <Refresh className="size-4" /> Restart
      </Button>
    </section>
  );
}

/* ----------------------------------------------------------- controller */

export default function ExpertSystem() {
  const [screen, setScreen] = useState<Screen>("splash");
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Partial<Record<SymptomId, Answer>>>({});
  const [results, setResults] = useState<Conclusion[]>([]);
  const [detail, setDetail] = useState<{ id: DiseaseId; from: Screen } | null>(null);

  const goMenu = () => setScreen("menu");

  const startDiagnosis = () => {
    setAnswers({});
    setQIndex(0);
    setScreen("question");
  };

  const next = () => {
    if (qIndex < SYMPTOMS.length - 1) {
      setQIndex(qIndex + 1);
    } else {
      setResults(infer(answers));
      setScreen("processing");
    }
  };

  const back = () => (qIndex > 0 ? setQIndex(qIndex - 1) : setScreen("intro"));

  const openDetails = (id: DiseaseId, from: Screen) => {
    setDetail({ id, from });
    setScreen("details");
  };

  let view: React.ReactNode;
  switch (screen) {
    case "splash":
      view = <Splash onDone={goMenu} />;
      break;
    case "menu":
      view = <Menu go={(s) => setScreen(s)} />;
      break;
    case "intro":
      view = <Intro onStart={startDiagnosis} onHome={goMenu} />;
      break;
    case "question":
      view = (
        <Question
          index={qIndex}
          answer={answers[SYMPTOMS[qIndex].id]}
          onAnswer={(a) => setAnswers((prev) => ({ ...prev, [SYMPTOMS[qIndex].id]: a }))}
          onBack={back}
          onNext={next}
          onHome={goMenu}
        />
      );
      break;
    case "processing":
      view = <Processing onDone={() => setScreen("result")} />;
      break;
    case "result":
      view = <Result results={results} onDetails={(id) => openDetails(id, "result")} onNew={startDiagnosis} onHome={goMenu} />;
      break;
    case "details":
      view = detail && <Details id={detail.id} onBack={() => setScreen(detail.from)} onHome={goMenu} />;
      break;
    case "kb":
      view = <KnowledgeBase onOpen={(id) => openDetails(id, "kb")} onHome={goMenu} />;
      break;
    case "about":
      view = <About onHome={goMenu} />;
      break;
    case "exit":
      view = <Goodbye onRestart={() => setScreen("splash")} />;
      break;
  }

  return (
    <div className="w-full max-w-2xl">
      {view}
      <p className="mt-4 text-center text-xs text-muted">ISP543 · Knowledge-Based System · Rule-Based with Certainty Factor</p>
    </div>
  );
}
