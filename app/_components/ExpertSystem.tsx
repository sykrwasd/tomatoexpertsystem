"use client";

import { useEffect, useState } from "react";
import {
  CONCLUSIONS,
  GROUPS,
  RULES,
  SYMPTOMS,
  conclusionById,
  keySymptoms,
  rulesFor,
  symptomById,
  symptomsInGroup,
  type ConclusionId,
  type Conflict,
  type SymptomId,
  type SymptomGroup,
} from "@/lib/knowledge";
import {
  ANSWER_CF,
  FIRING_THRESHOLD,
  MAX_CONCLUSIONS,
  conflictsIn,
  evidenceAreas,
  infer,
  mainArea,
  pendingRules,
  type Answer,
  type Result,
} from "@/lib/inference";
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
  Leaf,
  Refresh,
  Stethoscope,
} from "./Icons";

type Screen = "splash" | "menu" | "intro" | "areas" | "question" | "review" | "processing" | "result" | "details" | "kb" | "treatments" | "about" | "exit";
type Answers = Partial<Record<SymptomId, Answer>>;

const SPLASH_MS = 2400;
const PROCESS_MS = 2200;
const DISEASE_COUNT = CONCLUSIONS.filter((c) => c.kind === "Disease").length;
const PEST_COUNT = CONCLUSIONS.filter((c) => c.kind === "Pest").length;

const pct = (cf: number) => `${Math.round(cf * 100)}%`;

/* ---------------------------------------------------------------- shell */

function Window({
  title,
  icon,
  right,
  children,
  footer,
  wide,
}: {
  title: string;
  icon?: React.ReactNode;
  right?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
}) {
  const width = wide ? "max-w-6xl" : "max-w-4xl";
  return (
    <section className="screen-in flex flex-1 flex-col">
      <header className="sticky top-0 z-10 border-b border-line bg-paper/85 px-4 py-3 backdrop-blur sm:px-10 sm:py-4">
        <div className={`mx-auto flex w-full items-center gap-3 ${width}`}>
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-leaf-soft text-leaf-dark sm:size-9">{icon}</span>
          <h2 className="min-w-0 flex-1 truncate font-display text-lg font-semibold tracking-tight sm:text-xl">{title}</h2>
          {right}
        </div>
      </header>
      <div className="flex-1 px-4 py-6 sm:px-10 sm:py-8">
        <div className={`mx-auto w-full ${width}`}>{children}</div>
      </div>
      {footer && (
        <footer className="sticky bottom-16 z-10 border-t border-line bg-card/95 px-4 py-3 backdrop-blur sm:px-10 sm:py-4 lg:bottom-0">
          <div className={`mx-auto flex w-full items-center justify-between gap-3 ${width}`}>{footer}</div>
        </footer>
      )}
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
  variant?: "primary" | "secondary";
  disabled?: boolean;
  className?: string;
}) {
  const styles = {
    primary: "bg-leaf text-white hover:bg-leaf-dark shadow-sm",
    secondary: "border border-line bg-white text-ink hover:border-leaf hover:text-leaf-dark",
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

function CfBar({ cf, tone = "leaf" }: { cf: number; tone?: "leaf" | "muted" }) {
  const color = { leaf: "bg-leaf", muted: "bg-muted/50" }[tone];
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-line/70">
      <div className={`h-full rounded-full ${color} transition-[width] duration-700`} style={{ width: pct(cf) }} />
    </div>
  );
}

function Code({ children, tone = "muted" }: { children: React.ReactNode; tone?: "muted" | "tomato" | "leaf" }) {
  const c = { muted: "bg-paper text-muted", tomato: "bg-tomato-soft text-tomato-dark", leaf: "bg-leaf-soft text-leaf-dark" }[tone];
  return <span className={`inline-block rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold ${c}`}>{children}</span>;
}

function KindBadge({ id }: { id: ConclusionId }) {
  const c = conclusionById(id);
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${c.kind === "Pest" ? "bg-amber-100 text-amber-800" : "bg-tomato-soft text-tomato-dark"}`}>
      {c.type}
    </span>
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
        <h1 className="mt-2 font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">Tomato Disease Diagnostic Expert System</h1>
        <div className="mt-8 h-2.5 w-full max-w-xs overflow-hidden rounded-full bg-line sm:max-w-sm">
          <div className="fill-bar h-full rounded-full bg-leaf" style={{ ["--dur" as string]: `${SPLASH_MS}ms` }} />
        </div>
        <p className="mt-2 text-sm text-muted">Loading knowledge base…</p>
      </div>
    </button>
  );
}

function Menu({ go }: { go: (s: Screen) => void }) {
  const stats = [
    [ASKED_COUNT, "Symptoms", `asked, of ${SYMPTOMS.length} listed`],
    [DISEASE_COUNT, "Diseases", "P01–P" + String(DISEASE_COUNT).padStart(2, "0")],
    [PEST_COUNT, "Pests", "H01–H" + String(PEST_COUNT).padStart(2, "0")],
    [RULES.length, "Rules", "R001–R" + String(RULES.length).padStart(3, "0")],
  ] as const;
  const cards = [
    { label: "Disease Information", desc: `Browse ${DISEASE_COUNT} diseases and ${PEST_COUNT} pests.`, icon: Book, to: "kb" as Screen },
    { label: "Treatment Information", desc: `Treatment and control steps T01–T${CONCLUSIONS.length}.`, icon: Leaf, to: "treatments" as Screen },
    { label: "About System", desc: "Forward chaining and certainty factor explained.", icon: Info, to: "about" as Screen },
  ];
  return (
    <Window title="Home" icon={<Home className="size-5" />} wide>
      <div className="relative overflow-hidden rounded-3xl bg-leaf px-5 py-6 text-white sm:px-10 sm:py-10">
        <LeafArt variant="healthy" className="pointer-events-none absolute -right-8 -top-10 size-56 rotate-[140deg] opacity-15" />
        <LeafArt variant="healthy" className="pointer-events-none absolute -bottom-16 right-40 size-40 -rotate-12 opacity-10" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="hidden size-28 shrink-0 place-items-center rounded-2xl bg-white/95 sm:grid">
            <TomatoLogo className="size-20 sm:size-24" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">Knowledge-Based System</p>
            <h1 className="mt-1 font-display text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">Tomato Disease Diagnostic Expert System</h1>
            <p className="mt-2 max-w-xl text-sm text-white/80">
              Identify tomato diseases and pests from observed symptoms using rule-based inference with certainty factors.
            </p>
            <button
              type="button"
              onClick={() => go("intro")}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-leaf-dark shadow-sm transition hover:bg-leaf-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Stethoscope className="size-4" /> Diagnose Disease <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([n, label, range]) => (
          <div key={label} className="rounded-2xl border border-line bg-card px-4 py-3 sm:px-5 sm:py-4">
            <dt className="text-xs font-medium uppercase tracking-wider text-muted">{label}</dt>
            <dd className="mt-1 font-display text-2xl font-semibold text-leaf-dark sm:text-3xl">{n}</dd>
            <dd className="font-mono text-[11px] text-muted">{range}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid gap-3 xl:grid-cols-3">
        {cards.map(({ label, desc, icon: Icon, to }) => (
          <button
            key={label}
            type="button"
            onClick={() => go(to)}
            className="group flex items-center gap-4 rounded-2xl border border-line bg-card px-5 py-4 text-left transition hover:border-leaf hover:bg-leaf-soft/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-leaf-soft text-leaf-dark">
              <Icon className="size-5" />
            </span>
            <span className="flex-1">
              <span className="block font-medium">{label}</span>
              <span className="block text-sm text-muted">{desc}</span>
            </span>
            <ChevronRight className="size-4 text-muted transition group-hover:translate-x-0.5" />
          </button>
        ))}
      </div>

      <h3 className="mt-10 text-xs font-semibold uppercase tracking-wider text-muted">Covered in the knowledge base</h3>
      <div className="mt-3 flex flex-wrap gap-2">
        {CONCLUSIONS.map((c) => (
          <span key={c.id} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card py-1 pl-1 pr-3 text-xs">
            <LeafArt variant={c.art} className="size-6" />
            {c.name}
          </span>
        ))}
      </div>
    </Window>
  );
}

const NAV: { label: string; icon: (p: { className?: string }) => React.ReactNode; to: Screen; match: Screen[] }[] = [
  { label: "Home", icon: Home, to: "menu", match: ["menu"] },
  { label: "Diagnose Disease", icon: Stethoscope, to: "intro", match: ["intro", "areas", "question", "review", "processing", "result"] },
  { label: "Disease Information", icon: Book, to: "kb", match: ["kb"] },
  { label: "Treatment Information", icon: Leaf, to: "treatments", match: ["treatments"] },
  { label: "About System", icon: Info, to: "about", match: ["about"] },
];

function Sidebar({
  active,
  go,
  step,
  groups,
  answers,
  onStep,
}: {
  active: Screen;
  go: (s: Screen) => void;
  step: number;
  groups: SymptomGroup[];
  answers: Answers;
  onStep: (i: number) => void;
}) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col border-r border-line bg-card lg:flex">
      <div className="flex items-center gap-3 border-b border-line px-5 py-5">
        <TomatoLogo className="size-11 shrink-0" />
        <div className="leading-tight">
          <p className="font-display text-[15px] font-semibold">Tomato Disease</p>
          <p className="text-xs text-muted">Diagnostic Expert System</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Main">
        <ul className="grid gap-1">
          {NAV.map(({ label, icon: Icon, to, match }) => {
            const on = match.includes(active);
            return (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => go(to)}
                  aria-current={on ? "page" : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
                    on ? "bg-leaf text-white" : "text-ink/80 hover:bg-leaf-soft/60 hover:text-ink"
                  }`}
                >
                  <Icon className="size-[18px]" />
                  {label}
                </button>
                {to === "intro" && active === "question" && (
                  <ol className="mb-2 ml-5 mt-2 grid gap-0.5 border-l-2 border-line pl-3">
                    {groups.map((g, i) => {
                      const n = symptomsInGroup(g.id).filter((s) => answers[s.id]).length;
                      return (
                        <li key={g.id}>
                          <button
                            type="button"
                            onClick={() => onStep(i)}
                            className={`flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition ${
                              i === step ? "bg-leaf-soft font-semibold text-leaf-dark" : "text-muted hover:text-ink"
                            }`}
                          >
                            <span>
                              {i + 1}. {g.title}
                            </span>
                            {n > 0 && <span className="rounded-full bg-tomato px-1.5 font-mono text-[10px] font-semibold text-white">{n}</span>}
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-line px-3 py-4">
        <button
          type="button"
          onClick={() => go("exit")}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ink/80 transition hover:bg-tomato-soft hover:text-tomato-dark"
        >
          <ExitIcon className="size-[18px]" /> Exit
        </button>
        <p className="mt-3 px-3 text-[11px] leading-relaxed text-muted">
          ISP543 · Knowledge-Based System
          <br />
          Rule-Based with Certainty Factor
        </p>
      </div>
    </aside>
  );
}

function MobileNav({ active, go }: { active: Screen; go: (s: Screen) => void }) {
  return (
    <>
      {/* Brand bar */}
      <div className="flex items-center gap-2.5 border-b border-line bg-card px-4 py-2.5 lg:hidden">
        <TomatoLogo className="size-7 shrink-0" />
        <p className="truncate font-display text-sm font-semibold">Tomato Disease Diagnostic Expert System</p>
      </div>

      {/* Bottom tab bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
        aria-label="Main"
      >
        <ul className="grid h-16 grid-cols-6">
          {MOBILE_TABS.map(({ label, icon: Icon, to, match }) => {
            const on = match.includes(active);
            return (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => go(to)}
                  aria-current={on ? "page" : undefined}
                  className={`flex h-full w-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition ${
                    on ? "text-leaf-dark" : "text-muted"
                  }`}
                >
                  <span className={`grid h-7 w-12 place-items-center rounded-full transition ${on ? "bg-leaf text-white" : ""}`}>
                    <Icon className="size-[18px]" />
                  </span>
                  {label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

const MOBILE_TABS: typeof NAV = [
  { ...NAV[0], label: "Home" },
  { ...NAV[1], label: "Diagnose" },
  { ...NAV[2], label: "Diseases" },
  { ...NAV[3], label: "Treatment" },
  { ...NAV[4], label: "About" },
  { label: "Exit", icon: ExitIcon, to: "exit", match: [] },
];

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <Window title="Diagnose Disease" icon={<Stethoscope className="size-5" />}>
      <div className="flex flex-col items-center py-4 text-center">
        <div className="grid size-20 place-items-center rounded-2xl bg-leaf-soft text-leaf-dark">
          <Clipboard className="size-10" />
        </div>
        <p className="mt-6 max-w-sm text-lg leading-relaxed">Answer the following questions about the tomato plant&apos;s symptoms.</p>
        <ul className="mt-5 grid gap-2 text-left text-sm text-muted">
          <li className="flex gap-2"><span className="text-leaf">●</span>First, choose which parts of the plant are affected (leaves, stems, fruit, whole plant, insects &amp; environment).</li>
          <li className="flex gap-2"><span className="text-leaf">●</span>You will only be asked about the areas you choose.</li>
          <li className="flex gap-2"><span className="text-leaf">●</span>Mark <b className="text-ink">Yes</b> for each symptom you observe, or <b className="text-ink">Not sure</b> if you can&apos;t tell.</li>
          <li className="flex gap-2"><span className="text-leaf">●</span>Symptoms you leave unmarked are treated as <b className="text-ink">No</b>.</li>
        </ul>
        <Button onClick={onStart} className="mt-8 px-8">
          Start <ChevronRight className="size-4" />
        </Button>
      </div>
    </Window>
  );
}

function Areas({
  selected,
  onToggle,
  onToggleAll,
  onBack,
  onContinue,
}: {
  selected: string[];
  onToggle: (id: string) => void;
  onToggleAll: () => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  const questions = selected.reduce((n, id) => n + symptomsInGroup(id).length, 0);
  const all = selected.length === GROUPS.length;
  return (
    <Window
      title="Affected Areas"
      icon={<Clipboard className="size-5" />}
     
      footer={
        <>
          <Button variant="secondary" onClick={onBack}>
            <ChevronLeft className="size-4" /> Back
          </Button>
          <span className="hidden text-xs text-muted sm:block">
            {selected.length} area{selected.length === 1 ? "" : "s"} · {questions} question{questions === 1 ? "" : "s"}
          </span>
          <Button onClick={onContinue} disabled={selected.length === 0}>
            Continue <ChevronRight className="size-4" />
          </Button>
        </>
      }
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl font-semibold tracking-tight">Where do you see the problem?</h3>
          <p className="mt-1 text-sm text-muted">Select every part of the plant that shows symptoms. Only questions for the selected areas will be asked.</p>
        </div>
        <button type="button" onClick={onToggleAll} className="text-sm font-medium text-leaf-dark underline-offset-4 hover:underline">
          {all ? "Clear all" : "Select all"}
        </button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {GROUPS.map((g) => {
          const on = selected.includes(g.id);
          const n = symptomsInGroup(g.id).length;
          return (
            <button
              key={g.id}
              type="button"
              role="checkbox"
              aria-checked={on}
              onClick={() => onToggle(g.id)}
              className={`flex items-start gap-3 rounded-2xl border-2 p-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf sm:gap-4 sm:p-4 ${
                on ? "border-leaf bg-leaf-soft/60" : "border-line bg-card hover:border-leaf/50"
              }`}
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white sm:size-16">
                <LeafArt variant={g.art} className="size-9 sm:size-12" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{g.title}</span>
                <span className="mt-0.5 block text-sm leading-snug text-muted">{g.subtitle}</span>
                <span className="mt-1.5 block font-mono text-[11px] text-muted">{n} questions</span>
              </span>
              <span
                className={`mt-1 grid size-5 shrink-0 place-items-center rounded-md border-2 transition ${
                  on ? "border-leaf bg-leaf text-white" : "border-muted/40 bg-white"
                }`}
                aria-hidden="true"
              >
                {on && (
                  <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {selected.length > 0 && !selected.includes("env") && (
        <p className="mt-5 rounded-xl border border-amber-300/70 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <b>Tip:</b> also selecting <b>Insects &amp; Environment</b> (humidity, heat, chemical use, insects) can raise the certainty of many diagnoses.
        </p>
      )}
    </Window>
  );
}

const OPTIONS: { value: Answer; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "unsure", label: "Not sure" },
];

function GroupStep({
  index,
  groups,
  answers,
  onAnswer,
  onBack,
  onNext,
}: {
  index: number;
  groups: SymptomGroup[];
  answers: Answers;
  onAnswer: (id: SymptomId, a: Answer | undefined) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const g = groups[index];
  const items = symptomsInGroup(g.id);
  const last = index === groups.length - 1;
  const marked = items.filter((s) => answers[s.id]).length;
  const total = Object.keys(answers).length;

  return (
    <Window
      title={`Symptom Assessment (${index + 1}/${groups.length})`}
      icon={<Clipboard className="size-5" />}
     
      footer={
        <>
          <Button variant="secondary" onClick={onBack}>
            <ChevronLeft className="size-4" /> Back
          </Button>
          <span className="hidden text-xs text-muted sm:block">{total} symptom{total === 1 ? "" : "s"} marked</span>
          <Button onClick={onNext}>
            {last ? "Diagnose" : "Next"} <ChevronRight className="size-4" />
          </Button>
        </>
      }
    >
      <div className="-mt-2 mb-6 flex gap-1.5">
        {groups.map((x, i) => (
          <div key={x.id} className={`h-1.5 flex-1 rounded-full ${i <= index ? "bg-tomato" : "bg-line/70"}`} />
        ))}
      </div>

      <div key={g.id} className="screen-in">
        <div className="flex items-center gap-4">
          <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-leaf-soft/60">
            <LeafArt variant={g.art} className="size-12" />
          </div>
          <div>
            <h3 className="font-display text-xl font-semibold leading-snug sm:text-2xl">{g.title}</h3>
            <p className="text-sm text-muted">{g.subtitle}</p>
          </div>
        </div>
        <p className="mt-4 text-xs text-muted">
          {marked} of {items.length} marked in this group. Unmarked = No.
        </p>

        <ul className="mt-3 grid gap-2">
          {items.map((s) => {
            const a = answers[s.id];
            return (
              <li
                key={s.id}
                className={`flex flex-col gap-2 rounded-xl border px-3 py-2.5 transition sm:flex-row sm:items-center sm:gap-3 ${
                  a === "yes" ? "border-leaf bg-leaf-soft/60" : a === "unsure" ? "border-amber-400/70 bg-amber-50" : "border-line bg-white"
                }`}
              >
                <div className="flex flex-1 items-start gap-2.5">
                  <Code tone={a ? "leaf" : "muted"}>{s.id}</Code>
                  <span className="text-sm leading-snug">{s.text}</span>
                </div>
                <div className="flex shrink-0 gap-1.5 self-end sm:self-auto" role="group" aria-label={`Answer for ${s.id}`}>
                  {OPTIONS.map((o) => {
                    const on = a === o.value;
                    return (
                      <button
                        key={o.value}
                        type="button"
                        aria-pressed={on}
                        onClick={() => onAnswer(s.id, on ? undefined : o.value)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-leaf ${
                          on
                            ? o.value === "yes"
                              ? "border-leaf bg-leaf text-white"
                              : "border-amber-500 bg-amber-400 text-amber-950"
                            : "border-line bg-white text-muted hover:border-leaf/60 hover:text-ink"
                        }`}
                      >
                        {o.label}
                      </button>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </Window>
  );
}

/** Asks again about contradictory symptoms that were both answered Yes. */
function Review({
  conflicts,
  answers,
  onAnswer,
  onBack,
  onNext,
}: {
  conflicts: Conflict[];
  answers: Answers;
  onAnswer: (id: SymptomId, a: Answer | undefined) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const choices: { value: Answer | undefined; label: string }[] = [...OPTIONS, { value: undefined, label: "No" }];
  return (
    <Window
      title="Check Your Answers"
      icon={<Clipboard className="size-5" />}
      footer={
        <>
          <Button variant="secondary" onClick={onBack}>
            <ChevronLeft className="size-4" /> Back
          </Button>
          <Button onClick={onNext}>
            Diagnose <ChevronRight className="size-4" />
          </Button>
        </>
      }
    >
      <h3 className="font-display text-2xl font-semibold tracking-tight">Some answers contradict each other</h3>
      <p className="mt-1 text-sm text-muted">Look at the plant again and correct these answers. If you are sure both are true, leave them as they are.</p>
      <ul className="mt-6 grid gap-4">
        {conflicts.map((c) => (
          <li key={c.pair.join()} className="rounded-2xl border border-line bg-card">
            <p className="border-b border-line px-4 py-3 text-sm font-medium">{c.reason}</p>
            {c.pair.map((id) => (
              <div key={id} className="flex flex-col gap-2 border-b border-line px-4 py-3 last:border-b-0 sm:flex-row sm:items-center sm:gap-3">
                <div className="flex flex-1 items-start gap-2.5">
                  <Code tone="leaf">{id}</Code>
                  <span className="text-sm leading-snug">{symptomById(id).text}</span>
                </div>
                <div className="flex shrink-0 gap-1.5 self-end sm:self-auto" role="group" aria-label={`Answer for ${id}`}>
                  {choices.map((o) => {
                    const on = answers[id] === o.value;
                    return (
                      <button
                        key={o.label}
                        type="button"
                        aria-pressed={on}
                        onClick={() => onAnswer(id, o.value)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-leaf ${
                          on ? "border-leaf bg-leaf text-white" : "border-line bg-white text-muted hover:border-leaf/60 hover:text-ink"
                        }`}
                      >
                        {o.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </li>
        ))}
      </ul>
    </Window>
  );
}

function Cog({ size, className, reverse }: { size: number; className?: string; reverse?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true">
      <g className={reverse ? "spin-rev" : "spin-slow"}>
        <circle cx="50" cy="50" r="36" fill="none" stroke="currentColor" strokeWidth="14" strokeDasharray="14.1 14.1" />
        <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="6" />
        <circle cx="50" cy="50" r="11" fill="none" stroke="currentColor" strokeWidth="6" />
      </g>
    </svg>
  );
}

function Processing({ onDone, factCount }: { onDone: () => void; factCount: number }) {
  useEffect(() => {
    const t = setTimeout(onDone, PROCESS_MS);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <Window title="Diagnosing…" icon={<Gear className="size-5" />}>
      <div className="flex flex-col items-center py-6 text-center" role="status" aria-live="polite">
        <div className="relative h-32 w-44 text-leaf">
          <Cog size={96} className="absolute left-2 top-0" />
          <Cog size={64} reverse className="absolute bottom-0 right-2 text-tomato" />
        </div>
        <p className="mt-6 max-w-sm leading-relaxed">
          Analysing your answers using rule-based inference
          <br />
          <span className="text-muted">(Forward Chaining &amp; Certainty Factor)…</span>
        </p>
        <p className="mt-2 font-mono text-xs text-muted">
          {factCount} facts · {RULES.length} rules · {CONCLUSIONS.length} conclusions
        </p>
        <div className="mt-6 h-2.5 w-full max-w-xs overflow-hidden rounded-full bg-line">
          <div className="fill-bar h-full rounded-full bg-leaf" style={{ ["--dur" as string]: `${PROCESS_MS}ms` }} />
        </div>
      </div>
    </Window>
  );
}

function AreasExamined({ areas }: { areas: SymptomGroup[] }) {
  return (
    <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
      Areas examined:
      {areas.map((a) => (
        <span key={a.id} className="rounded-full border border-line bg-card px-2 py-0.5 text-ink">
          {a.title}
        </span>
      ))}
    </p>
  );
}

function TreatmentBox({ id }: { id: ConclusionId }) {
  const d = conclusionById(id);
  return (
    <div className="rounded-xl border border-leaf/30 bg-leaf-soft/40 px-4 py-3">
      <h5 className="flex items-center gap-2 text-sm font-semibold">
        Recommended Treatment / Control <Code tone="leaf">{d.treatmentId}</Code>
      </h5>
      <ul className="mt-2 grid gap-1.5 text-sm">
        {d.treatment.map((t) => (
          <li key={t} className="flex gap-2">
            <span className="mt-0.5 shrink-0 text-leaf">
              <CheckCircle className="size-4" />
            </span>
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

function AreaResult({
  area,
  found,
  areas,
  onDetails,
}: {
  area: SymptomGroup;
  areas: SymptomGroup[];
  found: Result[];
  onDetails: (id: ConclusionId) => void;
}) {
  const top = found[0];
  const d = conclusionById(top.id);
  const evidence = evidenceAreas(top);
  const alsoIn = areas.filter((a) => a.id !== area.id && evidence.has(a.id));
  const [showAll, setShowAll] = useState(false);
  const others = showAll ? found.slice(1) : found.slice(1, 4);
  const hidden = found.length - 1 - others.length;
  return (
    <section className="flex flex-col rounded-2xl border border-line bg-card">
      <header className="flex items-center gap-2.5 border-b border-line px-4 py-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-leaf-soft/60">
          <LeafArt variant={area.art} className="size-6" />
        </span>
        <h4 className="min-w-0 flex-1 truncate text-sm font-semibold">{area.title}</h4>
        <span className="rounded-full bg-tomato-soft px-2 py-0.5 text-[11px] font-semibold text-tomato-dark">
          {found.length} finding{found.length === 1 ? "" : "s"}
        </span>
      </header>

      <div className="flex flex-1 flex-col gap-4 px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="shrink-0 rounded-xl border border-line bg-leaf-soft/50 p-1.5">
            <LeafArt variant={d.art} className="size-16" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted">Most likely {d.kind === "Pest" ? "pest" : "disease"}</p>
            <h5 className="font-display text-xl font-semibold leading-tight tracking-tight">{d.name}</h5>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <Code tone="tomato">{d.id}</Code>
              <KindBadge id={d.id} />
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium">Certainty</span>
            <span className="font-mono text-sm font-semibold text-leaf-dark">
              {top.cf.toFixed(2)} <span className="text-xs text-muted">({pct(top.cf)})</span>
            </span>
          </div>
          <CfBar cf={top.cf} />
          {alsoIn.length > 0 && (
            <p className="mt-2 text-xs text-muted">Also supported by: {alsoIn.map((a) => a.title).join(", ")}</p>
          )}
        </div>

        <TreatmentBox id={d.id} />

        {others.length > 0 && (
          <div>
            <h6 className="text-[11px] font-semibold uppercase tracking-wider text-muted">Other possibilities</h6>
            <ul className="mt-1.5 grid gap-1">
              {others.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => onDetails(r.id)}
                    className="grid w-full grid-cols-[1fr_auto] items-center gap-x-2 gap-y-1 rounded-lg px-1.5 py-1 text-left text-xs transition hover:bg-leaf-soft/50"
                  >
                    <span className="truncate">
                      <span className="font-mono text-muted">{r.id}</span> {conclusionById(r.id).name}
                    </span>
                    <span className="font-mono text-muted">{pct(r.cf)}</span>
                    <span className="col-span-2">
                      <CfBar cf={r.cf} tone="muted" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {hidden > 0 && (
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="mt-1 px-1.5 text-xs font-medium text-leaf-dark underline-offset-4 hover:underline"
              >
                Show {hidden} more
              </button>
            )}
          </div>
        )}

        <Button variant="secondary" onClick={() => onDetails(d.id)} className="mt-auto w-full">
          View Details <ChevronRight className="size-4" />
        </Button>
      </div>
    </section>
  );
}

/** What the user answered, and which rules each answer helped to fire. */
function YourInputs({ answers, results, areas }: { answers: Answers; results: Result[]; areas: SymptomGroup[] }) {
  const total = Object.keys(answers).length;
  const pending = pendingRules(answers);
  return (
    <section className="mt-6 rounded-2xl border border-line bg-card">
      <header className="border-b border-line px-4 py-3 sm:px-5">
        <h4 className="font-display text-lg font-semibold">Your inputs ({total})</h4>
        <p className="text-sm text-muted">The symptoms you marked, and the rules each one helped to fire.</p>
      </header>
      {total === 0 && <p className="px-4 py-4 text-sm text-muted sm:px-5">You did not mark any symptom.</p>}
      {areas.map((area) => {
        const marked = symptomsInGroup(area.id).filter((s) => answers[s.id]);
        if (marked.length === 0) return null;
        return (
          <div key={area.id} className="border-b border-line px-4 py-4 last:border-b-0 sm:px-5">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-muted">{area.title}</h5>
            <ul className="mt-2 grid gap-3">
              {marked.map((s) => {
                const yes = answers[s.id] === "yes";
                const hits = results
                  .map((r) => ({ id: r.id, rules: r.fired.filter((f) => f.rule.if.includes(s.id)) }))
                  .filter((h) => h.rules.length > 0);
                const possible = yes ? [] : [...new Set(pending.filter((r) => r.if.includes(s.id)).map((r) => conclusionById(r.then).name))];
                return (
                  <li key={s.id} className="grid gap-2 md:grid-cols-2 md:gap-6">
                    <div className="flex items-start gap-2 text-sm">
                      <Code tone="leaf">{s.id}</Code>
                      <span className="min-w-0 flex-1">{s.text}</span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${yes ? "bg-leaf text-white" : "bg-amber-100 text-amber-900"}`}
                      >
                        {yes ? "Yes" : "Not sure"}
                      </span>
                    </div>
                    {!yes ? (
                      <p className="text-sm text-muted">
                        Not counted as evidence.
                        {possible.length > 0 && (
                          <>
                            {" "}
                            Check again, it may point to <span className="font-medium text-ink">{possible.join(", ")}</span>.
                          </>
                        )}
                      </p>
                    ) : hits.length > 0 ? (
                      <ul className="grid content-start gap-1.5">
                        {hits.map((h) => (
                          <li key={h.id} className="flex flex-wrap items-center gap-1.5 text-sm">
                            <span className="font-medium">{conclusionById(h.id).name}</span>
                            {h.rules.map((f) => (
                              <Code key={f.rule.id} tone="tomato">
                                {f.rule.id}
                              </Code>
                            ))}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-muted">No rule fired from this symptom.</p>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </section>
  );
}

/** Shown instead of treatments when too many conclusions fire to be believable. */
function Inconclusive({ results, allYes, onDetails }: { results: Result[]; allYes: boolean; onDetails: (id: ConclusionId) => void }) {
  return (
    <>
      <p className="mt-2 max-w-3xl text-sm text-muted">
        {allYes
          ? "You answered Yes to every question, which is unlikely for one plant, so no treatment is recommended."
          : `Your answers match ${results.length} problems at once, which is unlikely for one plant, so no treatment is recommended.`}{" "}
        Check your answers again and mark only
        what you clearly see, or ask an agricultural officer.
      </p>
      <ul className="mt-5 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {results.map((r) => (
          <li key={r.id}>
            <button
              type="button"
              onClick={() => onDetails(r.id)}
              className="grid w-full grid-cols-[1fr_auto] items-center gap-x-2 gap-y-1.5 rounded-xl border border-line bg-card px-3 py-2.5 text-left text-sm transition hover:border-leaf"
            >
              <span className="min-w-0">
                <span className="font-mono text-xs text-muted">{r.id}</span> {conclusionById(r.id).name}
              </span>
              <span className="font-mono text-xs text-muted">{r.cf.toFixed(2)}</span>
              <span className="col-span-2">
                <CfBar cf={r.cf} tone="muted" />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function ResultScreen({
  results,
  answers,
  areas,
  onDetails,
  onNew,
}: {
  results: Result[];
  answers: Answers;
  areas: SymptomGroup[];
  onDetails: (id: ConclusionId) => void;
  onNew: () => void;
}) {
  const [showTrace, setShowTrace] = useState(false);

  const footer = (
    <>
      <span />
      <Button onClick={onNew}>
        <Refresh className="size-4" /> New Diagnosis
      </Button>
    </>
  );

  if (results.length === 0) {
    const marked = Object.values(answers);
    const unsure = marked.filter((a) => a === "unsure").length;
    return (
      <Window title="Diagnosis Result" icon={<CheckCircle className="size-5" />} footer={footer}>
        <div className="flex flex-col items-center py-6 text-center">
          <LeafArt variant="healthy" className="size-32" />
          <h3 className="mt-4 font-display text-2xl font-semibold">
            {marked.length > 0 ? "Not enough information" : "No disease identified"}
          </h3>
          <p className="mt-2 max-w-sm text-muted">
            {marked.length === 0
              ? "You did not mark any symptom, so no rule fired. The plant may be healthy, or its symptoms are not covered by this system."
              : unsure > 0
                ? "There is not enough confirmed evidence to fire any rule. Check the symptoms you marked Not sure again, then start a new diagnosis."
                : "The symptoms you marked are not enough to fire any rule. Look for other symptoms, or select more areas, then start a new diagnosis."}
          </p>
          <div className="mt-5">
            <AreasExamined areas={areas} />
          </div>
        </div>
        <YourInputs answers={answers} results={results} areas={areas} />
      </Window>
    );
  }

  // Each conclusion is listed once, under the area of its main symptom.
  const withFindings = areas
    .map((a) => ({ area: a, found: results.filter((r) => mainArea(r) === a.id) }))
    .filter((p) => p.found.length > 0);
  const contributing = new Set(results.flatMap((r) => [...evidenceAreas(r)]));
  const clear = areas.filter((a) => !contributing.has(a.id));
  // Yes to every question asked, or too many conclusions, is not a believable description of one plant.
  const allYes = areas.every((a) => symptomsInGroup(a.id).every((s) => answers[s.id] === "yes"));
  const inconclusive = allYes || results.length > MAX_CONCLUSIONS;
  const conflicts = conflictsIn(answers);
  const cols =
    withFindings.length >= 3 ? "md:grid-cols-2 xl:grid-cols-3" : withFindings.length === 2 ? "md:grid-cols-2" : "max-w-xl";

  return (
    <Window title="Diagnosis Result" icon={<CheckCircle className="size-5" />} footer={footer} wide>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl font-semibold tracking-tight">
            {inconclusive
              ? allYes
                ? "Inconclusive: every symptom was marked Yes"
                : "Inconclusive: too many problems detected"
              : `${results.length} possible problem${results.length === 1 ? "" : "s"} found`}
          </h3>
          {clear.length > 0 && (
            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-muted">
              No problem found in:
              {clear.map((area) => (
                <span key={area.id} className="rounded-full border border-line bg-card px-2 py-0.5 text-xs text-ink">
                  {area.title}
                </span>
              ))}
            </p>
          )}
        </div>
      </div>

      {conflicts.length > 0 && (
        <div className="mt-5 rounded-xl border border-amber-300/70 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <p className="font-semibold">Some answers contradict each other, so this result may be unreliable.</p>
          <ul className="mt-1 grid gap-1">
            {conflicts.map((c) => (
              <li key={c.pair.join()}>
                <span className="font-mono text-xs">{c.pair.join(" + ")}</span>: {c.reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      {inconclusive ? (
        <Inconclusive results={results} allYes={allYes} onDetails={onDetails} />
      ) : (
        <div className={`mt-5 grid items-stretch gap-4 ${cols}`}>
          {withFindings.map(({ area, found }) => (
            <AreaResult key={area.id} area={area} areas={areas} found={found} onDetails={onDetails} />
          ))}
        </div>
      )}

      <YourInputs answers={answers} results={results} areas={areas} />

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
            {results.map((r) => (
              <div key={r.id} className="mb-3 last:mb-0">
                <p className="font-medium">
                  {r.id} · {conclusionById(r.id).name} <span className="font-mono text-leaf-dark">= {r.cf.toFixed(2)}</span>
                </p>
                <ul className="mt-1 grid gap-1 overflow-x-auto font-mono text-xs text-muted">
                  {r.fired.map((f) => (
                    <li key={f.rule.id} className="whitespace-nowrap">
                      <span className="text-tomato-dark">{f.rule.id}</span>: IF {f.rule.if.join(" ∧ ")} (CF {f.premiseCf.toFixed(2)}) × {f.rule.cf.toFixed(2)} ={" "}
                      {f.ruleCf.toFixed(2)}{" "}
                      {f.counted ? (
                        <>
                          → {f.cfBefore.toFixed(2)} ⇒ <b className="text-ink">{f.cfAfter.toFixed(2)}</b>
                        </>
                      ) : (
                        "(not added: same symptom already counted)"
                      )}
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

function Details({ id, onBack }: { id: ConclusionId; onBack: () => void }) {
  const d = conclusionById(id);
  const rules = rulesFor(id);
  return (
    <Window
      title={d.kind === "Pest" ? "Pest Information" : "Disease Information"}
      icon={<Book className="size-5" />}
     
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
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Code tone="tomato">{d.id}</Code>
            <KindBadge id={d.id} />
          </div>
          <h3 className="mt-1 font-display text-3xl font-semibold tracking-tight">{d.name}</h3>
          <p className="text-sm italic text-muted">{d.latin}</p>

          <h4 className="mt-5 text-sm font-semibold">Description</h4>
          <p className="mt-1 text-sm leading-relaxed">{d.description}</p>

          <h4 className="mt-5 text-sm font-semibold">Key symptoms</h4>
          <ul className="mt-1.5 grid gap-1.5 text-sm">
            {keySymptoms(id).map((s) => (
              <li key={s.id} className="flex items-start gap-2">
                <Code>{s.id}</Code>
                <span>{s.text}</span>
              </li>
            ))}
          </ul>

          <h4 className="mt-5 flex items-center gap-2 text-sm font-semibold">
            Treatment / Control <Code tone="leaf">{d.treatmentId}</Code>
          </h4>
          <ul className="mt-1.5 grid gap-1.5 text-sm">
            {d.treatment.map((t) => (
              <li key={t} className="flex gap-2">
                <span className="mt-0.5 text-leaf">
                  <CheckCircle className="size-4" />
                </span>
                {t}
              </li>
            ))}
          </ul>

          <details className="mt-5 rounded-xl border border-line bg-paper/60 px-4 py-3 text-sm">
            <summary className="cursor-pointer font-medium">Production rules ({rules.length})</summary>
            <ul className="mt-2 grid gap-1 overflow-x-auto font-mono text-xs">
              {rules.map((r) => (
                <li key={r.id} className="whitespace-nowrap">
                  <span className="text-tomato-dark">{r.id}</span>: IF [
                  {r.if.map((s, i) => (
                    <span key={s} title={symptomById(s).text}>
                      {i > 0 && " AND "}
                      <span className="underline decoration-dotted underline-offset-2">{s}</span>
                    </span>
                  ))}
                  ] THEN [{d.id}] <span className="text-muted">(CF: {r.cf.toFixed(2)})</span>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </Window>
  );
}

type Kind = "All" | "Disease" | "Pest";

function KindFilter({ value, onChange }: { value: Kind; onChange: (k: Kind) => void }) {
  return (
    <div className="flex rounded-lg border border-line bg-white p-0.5 text-xs font-medium" role="group" aria-label="Filter">
      {(["All", "Disease", "Pest"] as const).map((f) => (
        <button
          key={f}
          type="button"
          aria-pressed={value === f}
          onClick={() => onChange(f)}
          className={`rounded-md px-3 py-1.5 transition ${value === f ? "bg-leaf text-white" : "text-muted hover:text-ink"}`}
        >
          {f === "All" ? "All" : `${f}s`}
        </button>
      ))}
    </div>
  );
}

function KnowledgeBase({ onOpen, onHome }: { onOpen: (id: ConclusionId) => void; onHome: () => void }) {
  const [filter, setFilter] = useState<Kind>("All");
  const list = CONCLUSIONS.filter((c) => filter === "All" || c.kind === filter);
  return (
    <Window
      title="Disease Information (All)"
      icon={<Book className="size-5" />}
     
      footer={
        <Button variant="secondary" onClick={onHome}>
          <ChevronLeft className="size-4" /> Main Menu
        </Button>
      }
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {DISEASE_COUNT} diseases and {PEST_COUNT} pests in the knowledge base.
        </p>
        <KindFilter value={filter} onChange={setFilter} />
      </div>
      <ul className="grid gap-2.5 sm:grid-cols-2">
        {list.map((d) => (
          <li key={d.id}>
            <button
              type="button"
              onClick={() => onOpen(d.id)}
              className="group flex w-full items-center gap-3 rounded-xl border border-line bg-white px-3 py-2.5 text-left transition hover:border-leaf hover:bg-leaf-soft/40"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-leaf-soft/60">
                <LeafArt variant={d.art} className="size-10" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{d.name}</span>
                <span className="block text-xs text-muted">
                  <span className="font-mono">{d.id}</span> · {d.type}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted transition group-hover:translate-x-0.5" />
            </button>
          </li>
        ))}
      </ul>
    </Window>
  );
}

function Treatments({ onOpen }: { onOpen: (id: ConclusionId) => void }) {
  const [filter, setFilter] = useState<Kind>("All");
  const list = CONCLUSIONS.filter((c) => filter === "All" || c.kind === filter);
  return (
    <Window title="Treatment Information" icon={<Leaf className="size-5" />} wide>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">Treatment and control steps for every disease and pest in the knowledge base.</p>
        <KindFilter value={filter} onChange={setFilter} />
      </div>
      <ul className="grid gap-4 md:grid-cols-2">
        {list.map((d) => (
          <li key={d.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-4">
            <div className="flex items-center gap-3">
              <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-leaf-soft/60">
                <LeafArt variant={d.art} className="size-10" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-lg font-semibold leading-tight">{d.name}</h3>
                <p className="text-xs text-muted">
                  <span className="font-mono">{d.id}</span> · {d.type}
                </p>
              </div>
            </div>
            <TreatmentBox id={d.id} />
            <Button variant="secondary" onClick={() => onOpen(d.id)} className="mt-auto w-full">
              View {d.kind === "Pest" ? "Pest" : "Disease"} <ChevronRight className="size-4" />
            </Button>
          </li>
        ))}
      </ul>
    </Window>
  );
}

const ASKED_COUNT = GROUPS.reduce((n, g) => n + symptomsInGroup(g.id).length, 0);

function About({ onHome }: { onHome: () => void }) {
  return (
    <Window
      title="About System"
      icon={<Info className="size-5" />}
     
      footer={
        <Button variant="secondary" onClick={onHome}>
          <ChevronLeft className="size-4" /> Main Menu
        </Button>
      }
    >
      <div className="grid gap-5 text-sm leading-relaxed">
        <p>
          The <b>Tomato Disease Diagnostic Expert System</b> is a knowledge-based system that identifies tomato diseases, disorders and pests from observed symptoms.
          It was built for <b>ISP543 – Knowledge Based Systems</b>.
        </p>
        <dl className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
          {[
            [ASKED_COUNT, "Symptoms asked (G)"],
            [DISEASE_COUNT, "Diseases (P)"],
            [PEST_COUNT, "Pests (H)"],
            [RULES.length, "Rules (R)"],
          ].map(([n, l]) => (
            <div key={l} className="rounded-xl bg-leaf-soft/60 py-3">
              <dt className="sr-only">{l}</dt>
              <dd className="font-display text-2xl font-semibold text-leaf-dark">{n}</dd>
              <dd className="text-xs text-muted">{l}</dd>
            </div>
          ))}
        </dl>
        <div>
          <h4 className="font-semibold">Symptoms and questions</h4>
          <p className="mt-1 text-muted">
            The knowledge base lists {SYMPTOMS.length} symptoms, and the system asks about the <b className="text-ink">{ASKED_COUNT}</b> that are used by at least one
            rule. The other {SYMPTOMS.length - ASKED_COUNT} are not asked because they cannot change the diagnosis. You only see questions for the plant areas you select.
          </p>
        </div>
        <div>
          <h4 className="font-semibold">Inference method</h4>
          <p className="mt-1 text-muted">
            <b className="text-ink">Forward chaining</b>: every symptom you mark becomes a fact in working memory. The engine matches all {RULES.length} rules and fires each
            rule whose premises (combined with AND = minimum) reach a certainty of at least {FIRING_THRESHOLD}.
          </p>
        </div>
        <div>
          <h4 className="font-semibold">Certainty factors</h4>
          <p className="mt-1 text-muted">
            Answer certainty: Yes = {ANSWER_CF.yes.toFixed(1)}, unmarked = 0. Not sure means unknown: it is not counted as evidence, and the result asks you to check it again. A fired rule contributes CF<sub>premise</sub> ×
            CF<sub>rule</sub>. Rules for the same conclusion are combined with the formula below only when they share no
            symptom, so each symptom is counted once:
          </p>
          <p className="mt-2 rounded-lg bg-paper px-3 py-2 text-center font-mono text-xs">
            CF<sub>combined</sub> = CF<sub>1</sub> + CF<sub>2</sub> × (1 − CF<sub>1</sub>)
          </p>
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
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [results, setResults] = useState<Result[]>([]);
  const [detail, setDetail] = useState<{ id: ConclusionId; from: Screen } | null>(null);

  // Contradictions found when the questions were finished; kept fixed while the user corrects them.
  const [review, setReview] = useState<Conflict[]>([]);

  const [areas, setAreas] = useState<string[]>([]);
  // Only the areas the user said are affected, kept in the knowledge base's order.
  const groups = GROUPS.filter((g) => areas.includes(g.id));

  const goMenu = () => setScreen("menu");

  const startDiagnosis = () => {
    setAnswers({});
    setAreas([]);
    setStep(0);
    setScreen("areas");
    window.scrollTo({ top: 0 });
  };

  const toggleArea = (id: string) => setAreas((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]));

  const continueFromAreas = () => {
    // Drop answers from areas the user has since deselected.
    setAnswers((prev) =>
      Object.fromEntries(Object.entries(prev).filter(([id]) => areas.includes(symptomById(id as SymptomId).group))),
    );
    setStep(0);
    setScreen("question");
    window.scrollTo({ top: 0 });
  };

  const setAnswer = (id: SymptomId, a: Answer | undefined) =>
    setAnswers((prev) => {
      const next = { ...prev };
      if (a) next[id] = a;
      else delete next[id];
      return next;
    });

  const diagnose = () => {
    setResults(infer(answers));
    setScreen("processing");
    window.scrollTo({ top: 0 });
  };

  const next = () => {
    if (step < groups.length - 1) {
      setStep(step + 1);
      window.scrollTo({ top: 0 });
    } else {
      const found = conflictsIn(answers);
      if (found.length === 0) return diagnose();
      setReview(found);
      setScreen("review");
      window.scrollTo({ top: 0 });
    }
  };

  const back = () => {
    if (step > 0) {
      setStep(step - 1);
      window.scrollTo({ top: 0 });
    } else setScreen("areas");
  };

  const openDetails = (id: ConclusionId, from: Screen) => {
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
      view = <Intro onStart={startDiagnosis} />;
      break;
    case "areas":
      view = (
        <Areas
          selected={areas}
          onToggle={toggleArea}
          onToggleAll={() => setAreas(areas.length === GROUPS.length ? [] : GROUPS.map((g) => g.id))}
          onBack={() => setScreen("intro")}
          onContinue={continueFromAreas}
        />
      );
      break;
    case "question":
      view = <GroupStep index={step} groups={groups} answers={answers} onAnswer={setAnswer} onBack={back} onNext={next} />;
      break;
    case "review":
      view = <Review conflicts={review} answers={answers} onAnswer={setAnswer} onBack={() => setScreen("question")} onNext={diagnose} />;
      break;
    case "processing":
      view = <Processing factCount={Object.values(answers).filter((a) => a === "yes").length} onDone={() => setScreen("result")} />;
      break;
    case "result":
      view = <ResultScreen results={results} answers={answers} areas={groups} onDetails={(id) => openDetails(id, "result")} onNew={startDiagnosis} />;
      break;
    case "details":
      view = detail && <Details id={detail.id} onBack={() => setScreen(detail.from)} />;
      break;
    case "kb":
      view = <KnowledgeBase onOpen={(id) => openDetails(id, "kb")} onHome={goMenu} />;
      break;
    case "treatments":
      view = <Treatments onOpen={(id) => openDetails(id, "treatments")} />;
      break;
    case "about":
      view = <About onHome={goMenu} />;
      break;
    case "exit":
      view = <Goodbye onRestart={() => setScreen("splash")} />;
      break;
  }

  if (screen === "splash" || screen === "exit") {
    return (
      <div className="flex min-h-dvh items-center justify-center px-4 py-10">
        <div className="w-full max-w-2xl">{view}</div>
      </div>
    );
  }

  const active = screen === "details" && detail ? detail.from : screen;
  const go = (s: Screen) => {
    setScreen(s);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="flex min-h-dvh">
      <Sidebar
        active={active}
        go={go}
        step={step}
        groups={groups}
        answers={answers}
        onStep={(i) => {
          setStep(i);
          window.scrollTo({ top: 0 });
        }}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileNav active={active} go={go} />
        <main className="flex flex-1 flex-col pb-16 lg:pb-0">{view}</main>
      </div>
    </div>
  );
}
