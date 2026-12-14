// Textes affichés à l'écran pour les groupes musculaires et le matériel.
// L'ordre des listes est l'ordre d'affichage dans l'app.

import type { GroupeMusculaire, Materiel } from '../types';

export const GROUPES: { valeur: GroupeMusculaire; libelle: string }[] = [
  { valeur: 'dos', libelle: 'Dos' },
  { valeur: 'pectoraux', libelle: 'Pectoraux' },
  { valeur: 'epaules', libelle: 'Épaules' },
  { valeur: 'biceps', libelle: 'Biceps' },
  { valeur: 'triceps', libelle: 'Triceps' },
  { valeur: 'jambes', libelle: 'Jambes' },
  { valeur: 'abdos', libelle: 'Abdos' },
  { valeur: 'autre', libelle: 'Autre' },
];

export const MATERIELS: { valeur: Materiel; libelle: string }[] = [
  { valeur: 'poids_du_corps', libelle: 'Poids du corps' },
  { valeur: 'barre', libelle: 'Barre' },
  { valeur: 'halteres', libelle: 'Haltères' },
  { valeur: 'machine', libelle: 'Machine' },
  { valeur: 'poulie', libelle: 'Poulie' },
  { valeur: 'autre', libelle: 'Autre' },
];

/** Durées de repos proposées en un clic (en secondes) */
export const PRESETS_REPOS = [60, 90, 120, 180];

export function libelleGroupe(g: GroupeMusculaire): string {
  return GROUPES.find((x) => x.valeur === g)?.libelle ?? g;
}

export function libelleMateriel(m: Materiel): string {
  return MATERIELS.find((x) => x.valeur === m)?.libelle ?? m;
}

/** 90 → "1 min 30", 60 → "1 min", 45 → "45 s" */
export function formaterDuree(sec: number): string {
  const min = Math.floor(sec / 60);
  const s = sec % 60;
  if (min === 0) return `${s} s`;
  if (s === 0) return `${min} min`;
  return `${min} min ${String(s).padStart(2, '0')}`;
}

/** 65 → "1:05" (affichage du décompte) */
export function formaterMinSec(sec: number): string {
  const min = Math.floor(sec / 60);
  return `${min}:${String(sec % 60).padStart(2, '0')}`;
}
