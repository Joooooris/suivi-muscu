// Lecture et affichage des nombres "à la française" (virgule décimale).

import type { Materiel } from '../types';

/** Arrondit à 2 décimales (évite les 0,30000000004 des calculs informatiques) */
export function arrondir(n: number): number {
  return Math.round(n * 100) / 100;
}

/** "12,5" ou "12.5" → 12.5 ; texte vide ou invalide → null */
export function lireNombre(texte: string): number | null {
  const t = texte.trim().replace(',', '.');
  if (t === '' || t === '-' || t === '.') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

/** 12.5 → "12,5" */
export function formaterNombre(n: number | undefined): string {
  if (n === undefined) return '';
  return String(arrondir(n)).replace('.', ',');
}

/** De combien les boutons − / + changent la charge, selon le matériel */
export function pasDeCharge(materiel: Materiel): number {
  return materiel === 'halteres' || materiel === 'autre' ? 1 : 2.5;
}
