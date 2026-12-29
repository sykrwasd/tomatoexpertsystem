// Forward-chaining inference engine with MYCIN-style certainty factors.
import { CONCLUSIONS, CONFLICTS, RULES, symptomById, type ConclusionId, type Conflict, type Rule, type SymptomId } from "./knowledge";

export type Answer = "yes" | "unsure";

/**
 * Certainty the user attaches to each answer. "Not sure" is unknown: it is no evidence
 * for or against, so it cannot fire a rule. Unanswered symptoms count as No (0).
 */
export const ANSWER_CF: Record<Answer, number> = { yes: 1.0, unsure: 0 };

/** Minimum premise certainty for a rule to fire. */
export const FIRING_THRESHOLD = 0.2;

export interface FiredRule {
  rule: Rule;
  premiseCf: number; // min of premise CFs (AND)
  ruleCf: number; // premiseCf × rule.cf
  counted: boolean; // false when its evidence is already counted by a stronger rule
  cfBefore: number;
  cfAfter: number;
}

export interface Result {
  id: ConclusionId;
  cf: number;
  fired: FiredRule[];
}

/** Combine two positive certainty factors: CF1 + CF2 × (1 − CF1). */
export const combine = (a: number, b: number) => a + b * (1 - a);

/** More conclusions than this at once is not a believable diagnosis for one plant. */
export const MAX_CONCLUSIONS = 3;

/**
 * Choose which fired rules of one conclusion to combine. CF combination assumes independent
 * evidence, so rules sharing a symptom are never combined: each symptom counts once.
 * Of all such selections, the one with the highest combined CF is used.
 */
function selectIndependent(fired: FiredRule[]): Set<FiredRule> {
  let best: FiredRule[] = [];
  let bestCf = 0;
  const visit = (i: number, chosen: FiredRule[], used: Set<SymptomId>, cf: number) => {
    if (cf > bestCf + 1e-9) {
      best = chosen;
      bestCf = cf;
    }
    for (let k = i; k < fired.length; k++) {
      const f = fired[k];
      if (f.rule.if.some((s) => used.has(s))) continue;
      visit(k + 1, [...chosen, f], new Set([...used, ...f.rule.if]), combine(cf, f.ruleCf));
    }
  };
  visit(0, [], new Set(), 0);
  return new Set(best);
}

export function infer(answers: Partial<Record<SymptomId, Answer>>): Result[] {
  const facts = new Map<SymptomId, number>();
  for (const [id, ans] of Object.entries(answers) as [SymptomId, Answer][]) {
    facts.set(id, ANSWER_CF[ans]);
  }

  const results = new Map<ConclusionId, Result>(
    CONCLUSIONS.map((c) => [c.id, { id: c.id, cf: 0, fired: [] }]),
  );

  // Forward chaining: match every rule against working memory and fire those whose premises hold.
  for (const rule of RULES) {
    const premiseCf = Math.min(...rule.if.map((s) => facts.get(s) ?? 0));
    if (premiseCf < FIRING_THRESHOLD) continue;
    const ruleCf = premiseCf * rule.cf;
    results.get(rule.then)!.fired.push({ rule, premiseCf, ruleCf, counted: false, cfBefore: 0, cfAfter: 0 });
  }

  for (const r of results.values()) {
    const counted = selectIndependent(r.fired);
    for (const f of r.fired) {
      f.cfBefore = r.cf;
      f.counted = counted.has(f);
      if (f.counted) r.cf = combine(r.cf, f.ruleCf);
      f.cfAfter = r.cf;
    }
  }

  return [...results.values()].filter((r) => r.cf > 0).sort((a, b) => b.cf - a.cf);
}

/**
 * Rules that have not fired only because at least one premise was answered "Not sure":
 * every premise is Yes or Not sure. These are what the user should check again.
 */
export function pendingRules(answers: Partial<Record<SymptomId, Answer>>): Rule[] {
  return RULES.filter((r) => r.if.every((s) => answers[s]) && r.if.some((s) => answers[s] === "unsure"));
}

/** Pairs of contradictory symptoms that were both answered Yes. */
export function conflictsIn(answers: Partial<Record<SymptomId, Answer>>): Conflict[] {
  return CONFLICTS.filter((c) => c.pair.every((s) => answers[s] === "yes"));
}

/**
 * The one plant area a conclusion is reported under, so it is never shown twice:
 * the area of the main symptom, i.e. the first premise of its most basic fired rule.
 */
export const mainArea = (r: Result) => symptomById(r.fired[0].rule.if[0]).group;

/** Every plant area with a symptom that helped to fire a rule for the conclusion. */
export const evidenceAreas = (r: Result) => new Set(r.fired.flatMap((f) => f.rule.if.map((s) => symptomById(s).group)));
