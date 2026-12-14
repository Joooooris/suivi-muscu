// Affichage des charges et des séries sous forme de texte court.

import type { Materiel } from '../types';
import { formaterNombre } from './nombres';

/**
 * 20 → "20 kg".
 * Pour un exercice au poids du corps, la charge est le lest :
 * 0 → "PDC", 10 → "PDC +10 kg", −15 → "PDC −15 kg" (élastique).
 */
export function formaterCharge(charge: number, materiel: Materiel): string {
  if (materiel === 'poids_du_corps') {
    if (charge === 0) return 'PDC';
    const signe = charge > 0 ? '+' : '−';
    return `PDC ${signe}${formaterNombre(Math.abs(charge))} kg`;
  }
  return `${formaterNombre(charge)} kg`;
}

/**
 * Résumé d'une liste de séries :
 * - même charge partout : "20 kg × 8, 8, 8, 6"
 * - charges différentes : "20 kg × 8 · 22,5 kg × 6"
 */
export function resumeSeries(series: { reps: number; charge: number }[], materiel: Materiel): string {
  if (series.length === 0) return '—';
  const premiere = series[0].charge;
  if (series.every((s) => s.charge === premiere)) {
    return `${formaterCharge(premiere, materiel)} × ${series.map((s) => s.reps).join(', ')}`;
  }
  return series.map((s) => `${formaterCharge(s.charge, materiel)} × ${s.reps}`).join(' · ');
}
