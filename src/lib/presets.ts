import type { Brand, DecisionRule } from '@/domain/types';

const LEVELS: Record<string, string> = { Bassa: 'Low', Media: 'Normal', Alta: 'High', Extra: 'Extra High', Mista: 'Mixed' };

export function defaultTensionIndex(brand: Brand) {
  return Math.max(0, brand.tensions.findIndex((t) => t.standardLevel === 'Normal'));
}

/** Parametri per il costruttore, solo se la marca ha entrambi i materiali della regola. */
export function presetFor(brand: Brand, rule: Pick<DecisionRule, 'trebleMat' | 'bassMat' | 'tension'>) {
  const treble = brand.trebles.find((t) => t.material === rule.trebleMat);
  const bass = brand.basses.find((b) => b.material === rule.bassMat);
  if (!treble || !bass) return null;
  const level = LEVELS[rule.tension.split(' ')[0]];
  const x = brand.tensions.findIndex((t) => t.standardLevel === level);
  return { m: brand.id, c: treble.id, b: bass.id, t: String(x < 0 ? defaultTensionIndex(brand) : x) };
}
