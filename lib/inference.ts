// Forward-chaining inference engine with MYCIN-style certainty factors.
import { DISEASES, RULES, type DiseaseId, type Rule, type SymptomId } from "./knowledge";

export type Answer = "yes" | "no" | "unsure";

/** Certainty the user attaches to each answer. */
export const ANSWER_CF: Record<Answer, number> = { yes: 1.0, unsure: 0.5, no: 0 };

/** Minimum premise certainty for a rule to fire. */
export const FIRING_THRESHOLD = 0.2;

export interface FiredRule {
  rule: Rule;
  premiseCf: number; // min of premise CFs (AND)
  ruleCf: number; // premiseCf * rule.cf
  cfBefore: number;
  cfAfter: number;
}

export interface Conclusion {
  disease: DiseaseId;
  cf: number;
  fired: FiredRule[];
}

/** Combine two positive certainty factors: CF1 + CF2 × (1 − CF1). */
export const combine = (a: number, b: number) => a + b * (1 - a);

export function infer(answers: Partial<Record<SymptomId, Answer>>): Conclusion[] {
  const facts = new Map<SymptomId, number>();
  for (const [id, ans] of Object.entries(answers) as [SymptomId, Answer][]) {
    facts.set(id, ANSWER_CF[ans]);
  }

  const results = new Map<DiseaseId, Conclusion>(
    DISEASES.map((d) => [d.id, { disease: d.id, cf: 0, fired: [] }]),
  );

  // Forward chaining: scan the rule base, fire every rule whose premises hold.
  for (const rule of RULES) {
    const premiseCf = Math.min(...rule.if.map((s) => facts.get(s) ?? 0));
    if (premiseCf < FIRING_THRESHOLD) continue;
    const ruleCf = premiseCf * rule.cf;
    const c = results.get(rule.then)!;
    const cfBefore = c.cf;
    c.cf = combine(c.cf, ruleCf);
    c.fired.push({ rule, premiseCf, ruleCf, cfBefore, cfAfter: c.cf });
  }

  return [...results.values()].filter((c) => c.cf > 0).sort((a, b) => b.cf - a.cf);
}
