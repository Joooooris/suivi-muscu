// Petites fonctions pour manipuler et afficher les dates en français.

import type { DateJour } from '../types';

/** La date du jour au format "AAAA-MM-JJ" (selon l'heure du téléphone) */
export function aujourdhui(): DateJour {
  const d = new Date();
  const mois = String(d.getMonth() + 1).padStart(2, '0');
  const jour = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mois}-${jour}`;
}

/** Transforme "2026-12-14" en objet Date (à minuit, heure locale) */
export function versDate(jour: DateJour): Date {
  const [annee, mois, j] = jour.split('-').map(Number);
  return new Date(annee, mois - 1, j);
}

/** "2026-12-14" → "14 déc." */
export function formaterDateCourte(jour: DateJour): string {
  return versDate(jour).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

/** Nombre de jours (entiers) écoulés depuis un instant */
export function joursDepuis(instant: number): number {
  return Math.floor((Date.now() - instant) / (24 * 60 * 60 * 1000));
}

/** Un instant passé → "aujourd'hui", "hier" ou "il y a 5 jours" */
export function ilYA(instant: number): string {
  const jours = joursDepuis(instant);
  if (jours <= 0) return "aujourd'hui";
  if (jours === 1) return 'hier';
  return `il y a ${jours} jours`;
}

/** "2026-12-14" → "lun. 14 déc." */
export function formaterJour(jour: DateJour): string {
  return versDate(jour).toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

/** "2026-12-14" → "décembre 2026" */
export function formaterMois(jour: DateJour): string {
  return versDate(jour).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
}

/** "2026-12-14" → "lundi 14 décembre 2026" */
export function formaterDateLongue(jour: DateJour): string {
  return versDate(jour).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
