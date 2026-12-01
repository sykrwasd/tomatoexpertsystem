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
  type SymptomId,
  type SymptomGroup,
} from "@/lib/knowledge";
import { ANSWER_CF, FIRING_THRESHOLD, infer, resultsForArea, type Answer, type Result } from "@/lib/inference";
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

type Screen = "splash" | "menu" | "intro" | "areas" | "question" | "processing" | "result" | "details" | "kb" | "about" | "exit";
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
      <header className="sticky top-0 z-10 border-b border-line bg-paper/85 px-5 py-4 backdrop-blur sm:px-10">
        <div className={`mx-auto flex w-full items-center gap-3 ${width}`}>
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-leaf-soft text-leaf-dark">{icon}</span>
          <h2 className="flex-1 font-display text-xl font-semibold tracking-tight">{title}</h2>
          {right}
        </div>
      </header>
      <div className="flex-1 px-5 py-8 sm:px-10">
        <div className={`mx-auto w-full ${width}`}>{children}</div>
      </div>
      {footer && (
        <footer className="sticky bottom-0 z-10 border-t border-line bg-card/95 px-5 py-4 backdrop-blur sm:px-10">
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

function HomeButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label="Main menu" title="Main menu" className="rounded-lg p-1.5 text-muted transition hover:bg-white hover:text-ink lg:hidden">
      <Home className="size-5" />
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
    [SYMPTOMS.length, "Symptoms", "G01–G" + SYMPTOMS.length],
    [DISEASE_COUNT, "Diseases", "P01–P" + String(DISEASE_COUNT).padStart(2, "0")],
    [PEST_COUNT, "Pests", "H01–H" + String(PEST_COUNT).padStart(2, "0")],
    [RULES.length, "Rules", "R001–R" + String(RULES.length).padStart(3, "0")],
  ] as const;
  const cards = [
    { label: "Disease Information", desc: `Browse ${DISEASE_COUNT} diseases and ${PEST_COUNT} pests with treatments.`, icon: Book, to: "kb" as Screen },
    { label: "About System", desc: "Forward chaining and certainty factor explained.", icon: Info, to: "about" as Screen },
  ];
  return (
    <Window title="Home" icon={<Home className="size-5" />} wide>
      <div className="relative overflow-hidden rounded-3xl bg-leaf px-6 py-8 text-white sm:px-10 sm:py-10">
        <LeafArt variant="healthy" className="pointer-events-none absolute -right-8 -top-10 size-56 rotate-[140deg] opacity-15" />
        <LeafArt variant="healthy" className="pointer-events-none absolute -bottom-16 right-40 size-40 -rotate-12 opacity-10" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="grid size-24 shrink-0 place-items-center rounded-2xl bg-white/95 sm:size-28">
            <TomatoLogo className="size-20 sm:size-24" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">Knowledge-Based System</p>
            <h1 className="mt-1 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">Tomato Disease Diagnostic Expert System</h1>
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
          <div key={label} className="rounded-2xl border border-line bg-card px-5 py-4">
            <dt className="text-xs font-medium uppercase tracking-wider text-muted">{label}</dt>
            <dd className="mt-1 font-display text-3xl font-semibold text-leaf-dark">{n}</dd>
            <dd className="font-mono text-[11px] text-muted">{range}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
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
  { label: "Diagnose Disease", icon: Stethoscope, to: "intro", match: ["intro", "areas", "question", "processing", "result"] },
  { label: "Disease Information", icon: Book, to: "kb", match: ["kb"] },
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
    <div className="border-b border-line bg-card lg:hidden">
      <div className="flex items-center gap-2.5 px-4 pt-3">
        <TomatoLogo className="size-8" />
        <p className="font-display text-sm font-semibold">Tomato Disease Diagnostic Expert System</p>
      </div>
      <nav className="flex gap-1.5 overflow-x-auto px-4 py-3" aria-label="Main">
        {[...NAV, { label: "Exit", icon: ExitIcon, to: "exit" as Screen, match: [] as Screen[] }].map(({ label, icon: Icon, to, match }) => {
          const on = match.includes(active);
          return (
            <button
              key={label}
              type="button"
              onClick={() => go(to)}
              aria-current={on ? "page" : undefined}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                on ? "border-leaf bg-leaf text-white" : "border-line bg-white text-muted"
              }`}
            >
              <Icon className="size-3.5" />
              {label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

function Intro({ onStart, onHome }: { onStart: () => void; onHome: () => void }) {
  return (
    <Window title="Diagnose Disease" icon={<Stethoscope className="size-5" />} right={<HomeButton onClick={onHome} />}>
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
  onHome,
}: {
  selected: string[];
  onToggle: (id: string) => void;
  onToggleAll: () => void;
  onBack: () => void;
  onContinue: () => void;
  onHome: () => void;
}) {
  const questions = selected.reduce((n, id) => n + symptomsInGroup(id).length, 0);
  const all = selected.length === GROUPS.length;
  return (
    <Window
      title="Affected Areas"
      icon={<Clipboard className="size-5" />}
      right={<HomeButton onClick={onHome} />}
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
              className={`flex items-start gap-4 rounded-2xl border-2 p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf ${
                on ? "border-leaf bg-leaf-soft/60" : "border-line bg-card hover:border-leaf/50"
              }`}
            >
              <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-white">
                <LeafArt variant={g.art} className="size-12" />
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
  onHome,
}: {
  index: number;
  groups: SymptomGroup[];
  answers: Answers;
  onAnswer: (id: SymptomId, a: Answer | undefined) => void;
  onBack: () => void;
  onNext: () => void;
  onHome: () => void;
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
      right={<HomeButton onClick={onHome} />}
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
  onDetails,
}: {
  area: SymptomGroup;
  found: Result[];
  onDetails: (id: ConclusionId) => void;
}) {
  const top = found[0];
  const others = found.slice(1, 4);
  return (
    <section id={`area-${area.id}`} className="scroll-mt-24 rounded-2xl border border-line bg-card">
      <header className="flex items-center gap-3 border-b border-line px-5 py-3.5">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-leaf-soft/60">
          <LeafArt variant={area.art} className="size-8" />
        </span>
        <h4 className="flex-1 font-display text-lg font-semibold">{area.title}</h4>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${top ? "bg-tomato-soft text-tomato-dark" : "bg-leaf-soft text-leaf-dark"}`}>
          {top ? `${found.length} finding${found.length === 1 ? "" : "s"}` : "No problem detected"}
        </span>
      </header>

      {!top ? (
        <p className="px-5 py-4 text-sm text-muted">No rule fired from the symptoms you marked in this area.</p>
      ) : (
        <div className="grid gap-5 px-5 py-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="mx-auto shrink-0 rounded-2xl border border-line bg-leaf-soft/50 p-2.5 sm:mx-0">
              <LeafArt variant={conclusionById(top.id).art} className="size-28" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-muted">Most likely {conclusionById(top.id).kind === "Pest" ? "pest" : "disease"}</p>
              <h5 className="font-display text-2xl font-semibold tracking-tight">{conclusionById(top.id).name}</h5>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <Code tone="tomato">{top.id}</Code>
                <KindBadge id={top.id} />
                <span className="text-sm italic text-muted">{conclusionById(top.id).latin}</span>
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-sm font-medium">Certainty</span>
                <span className="font-mono text-base font-semibold text-leaf-dark">
                  {top.cf.toFixed(2)} <span className="text-sm text-muted">({pct(top.cf)})</span>
                </span>
              </div>
              <CfBar cf={top.cf} />
            </div>
          </div>

          <TreatmentBox id={top.id} />

          <div className="flex flex-wrap items-end justify-between gap-3">
            {others.length > 0 ? (
              <div className="min-w-0 flex-1">
                <h6 className="text-xs font-semibold uppercase tracking-wider text-muted">Other possibilities in this area</h6>
                <ul className="mt-2 grid gap-1">
                  {others.map((r) => (
                    <li key={r.id}>
                      <button
                        type="button"
                        onClick={() => onDetails(r.id)}
                        className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 rounded-lg px-2 py-1.5 text-left text-sm transition hover:bg-leaf-soft/50"
                      >
                        <Code>{r.id}</Code>
                        <span>{conclusionById(r.id).name}</span>
                        <span className="font-mono text-muted">{pct(r.cf)}</span>
                        <span className="col-span-3">
                          <CfBar cf={r.cf} tone="muted" />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <span />
            )}
            <Button variant="secondary" onClick={() => onDetails(top.id)}>
              View Details <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}

function ResultScreen({
  results,
  areas,
  onDetails,
  onNew,
  onHome,
}: {
  results: Result[];
  areas: SymptomGroup[];
  onDetails: (id: ConclusionId) => void;
  onNew: () => void;
  onHome: () => void;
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
    return (
      <Window title="Diagnosis Result" icon={<CheckCircle className="size-5" />} right={<HomeButton onClick={onHome} />} footer={footer}>
        <div className="flex flex-col items-center py-6 text-center">
          <LeafArt variant="healthy" className="size-32" />
          <h3 className="mt-4 font-display text-2xl font-semibold">No disease identified</h3>
          <p className="mt-2 max-w-sm text-muted">
            None of the rules in the knowledge base fired. The plant may be healthy, or the observed symptoms are not covered by this system.
            Try a new diagnosis with more areas selected.
          </p>
          <div className="mt-5">
            <AreasExamined areas={areas} />
          </div>
        </div>
      </Window>
    );
  }

  const perArea = areas.map((a) => ({ area: a, found: resultsForArea(results, a.id) }));
  const problems = new Set(perArea.flatMap((p) => (p.found[0] ? [p.found[0].id] : [])));
  const affected = perArea.filter((p) => p.found.length > 0).length;

  return (
    <Window title="Diagnosis Result" icon={<CheckCircle className="size-5" />} right={<HomeButton onClick={onHome} />} footer={footer}>
      {/* Summary: one line per examined area */}
      <div className="rounded-2xl bg-leaf px-5 py-5 text-white sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">Summary</p>
        <h3 className="mt-1 font-display text-2xl font-semibold">
          {problems.size} problem{problems.size === 1 ? "" : "s"} detected in {affected} of {areas.length} area{areas.length === 1 ? "" : "s"}
        </h3>
        <ul className="mt-4 grid gap-2">
          {perArea.map(({ area, found }) => (
            <li key={area.id}>
              <a
                href={`#area-${area.id}`}
                className="flex items-center gap-3 rounded-xl bg-white/10 px-3 py-2.5 text-sm transition hover:bg-white/20"
              >
                <span className="w-40 shrink-0 font-medium sm:w-52">{area.title}</span>
                <ChevronRight className="size-4 shrink-0 text-white/60" />
                {found[0] ? (
                  <>
                    <span className="min-w-0 flex-1 truncate font-semibold">{conclusionById(found[0].id).name}</span>
                    <span className="font-mono text-white/80">{pct(found[0].cf)}</span>
                  </>
                ) : (
                  <span className="flex-1 text-white/70">No problem detected</span>
                )}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 grid gap-5">
        {perArea.map(({ area, found }) => (
          <AreaResult key={area.id} area={area} found={found} onDetails={onDetails} />
        ))}
      </div>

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
                      {f.ruleCf.toFixed(2)} → {f.cfBefore.toFixed(2)} ⇒ <b className="text-ink">{f.cfAfter.toFixed(2)}</b>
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

function Details({ id, onBack, onHome }: { id: ConclusionId; onBack: () => void; onHome: () => void }) {
  const d = conclusionById(id);
  const rules = rulesFor(id);
  return (
    <Window
      title={d.kind === "Pest" ? "Pest Information" : "Disease Information"}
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

function KnowledgeBase({ onOpen, onHome }: { onOpen: (id: ConclusionId) => void; onHome: () => void }) {
  const [filter, setFilter] = useState<"All" | "Disease" | "Pest">("All");
  const list = CONCLUSIONS.filter((c) => filter === "All" || c.kind === filter);
  return (
    <Window
      title="Disease Information (All)"
      icon={<Book className="size-5" />}
      right={<HomeButton onClick={onHome} />}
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
        <div className="flex rounded-lg border border-line bg-white p-0.5 text-xs font-medium" role="tablist">
          {(["All", "Disease", "Pest"] as const).map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`rounded-md px-3 py-1.5 transition ${filter === f ? "bg-leaf text-white" : "text-muted hover:text-ink"}`}
            >
              {f === "All" ? "All" : `${f}s`}
            </button>
          ))}
        </div>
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

function About({ onHome }: { onHome: () => void }) {
  return (
    <Window
      title="About System"
      icon={<Info className="size-5" />}
      right={<HomeButton onClick={onHome} />}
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
            [SYMPTOMS.length, "Symptoms (G)"],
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
          <h4 className="font-semibold">Inference method</h4>
          <p className="mt-1 text-muted">
            <b className="text-ink">Forward chaining</b>: every symptom you mark becomes a fact in working memory. The engine matches all {RULES.length} rules and fires each
            rule whose premises (combined with AND = minimum) reach a certainty of at least {FIRING_THRESHOLD}.
          </p>
        </div>
        <div>
          <h4 className="font-semibold">Certainty factors</h4>
          <p className="mt-1 text-muted">
            Answer certainty: Yes = {ANSWER_CF.yes.toFixed(1)}, Not sure = {ANSWER_CF.unsure.toFixed(1)}, unmarked = 0. A fired rule contributes CF<sub>premise</sub> ×
            CF<sub>rule</sub>. Multiple rules for the same conclusion are combined with:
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

  const next = () => {
    if (step < groups.length - 1) {
      setStep(step + 1);
      window.scrollTo({ top: 0 });
    } else {
      setResults(infer(answers));
      setScreen("processing");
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
      view = <Intro onStart={startDiagnosis} onHome={goMenu} />;
      break;
    case "areas":
      view = (
        <Areas
          selected={areas}
          onToggle={toggleArea}
          onToggleAll={() => setAreas(areas.length === GROUPS.length ? [] : GROUPS.map((g) => g.id))}
          onBack={() => setScreen("intro")}
          onContinue={continueFromAreas}
          onHome={goMenu}
        />
      );
      break;
    case "question":
      view = <GroupStep index={step} groups={groups} answers={answers} onAnswer={setAnswer} onBack={back} onNext={next} onHome={goMenu} />;
      break;
    case "processing":
      view = <Processing factCount={Object.keys(answers).length} onDone={() => setScreen("result")} />;
      break;
    case "result":
      view = <ResultScreen results={results} areas={groups} onDetails={(id) => openDetails(id, "result")} onNew={startDiagnosis} onHome={goMenu} />;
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
        <main className="flex flex-1 flex-col">{view}</main>
      </div>
    </div>
  );
}
