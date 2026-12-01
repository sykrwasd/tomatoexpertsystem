// Forward-chaining inference engine with MYCIN-style certainty factors.
import { CONCLUSIONS, RULES, symptomById, type ConclusionId, type Rule, type SymptomId } from "./knowledge";

export type Answer = "yes" | "unsure";

/** Certainty the user attaches to each answer. Unanswered symptoms count as No (0). */
export const ANSWER_CF: Record<Answer, number> = { yes: 1.0, unsure: 0.5 };

/** Minimum premise certainty for a rule to fire. */
export const FIRING_THRESHOLD = 0.2;

export interface FiredRule {
  rule: Rule;
  premiseCf: number; // min of premise CFs (AND)
  ruleCf: number; // premiseCf × rule.cf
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
    const r = results.get(rule.then)!;
    const cfBefore = r.cf;
    r.cf = combine(r.cf, ruleCf);
    r.fired.push({ rule, premiseCf, ruleCf, cfBefore, cfAfter: r.cf });
  }

  return [...results.values()].filter((r) => r.cf > 0).sort((a, b) => b.cf - a.cf);
}

/**
 * Conclusions supported by evidence from one symptom group (plant area):
 * those with at least one fired rule that uses a symptom from that area.
 * Keeps the overall CF ranking.
 */
export function resultsForArea(results: Result[], area: string): Result[] {
  return results.filter((r) => r.fired.some((f) => f.rule.if.some((s) => symptomById(s).group === area)));
}
