// =====================================================================
//  CALCULS DES STATISTIQUES (dashboard Progrès)
//  Seules les séries COCHÉES ("faites") des séances TERMINÉES comptent.
// =====================================================================

import type { DateJour, Exercice, Id, Seance, Serie } from '../types';
import { arrondir } from './nombres';

/** 1RM estimé, formule d'Epley : charge × (1 + reps / 30) */
export function unRMEpley(charge: number, reps: number): number {
  return charge * (1 + reps / 30);
}

/** Une série faite, avec son contexte */
interface SerieFaite {
  serie: Serie;
  date: DateJour;
  /**
   * Charge réellement soulevée :
   * - exercice avec charge : la charge ;
   * - exercice au poids du corps : poids de corps + lest, si le poids de corps
   *   est renseigné dans la séance ; sinon null (impossible à calculer).
   */
  chargeEffective: number | null;
}

function seriesFaites(seance: Seance, exercice: Exercice): SerieFaite[] {
  const auPoidsDuCorps = exercice.materiel === 'poids_du_corps';
  return seance.exercices
    .filter((e) => e.exerciceId === exercice.id)
    .flatMap((e) => e.series)
    .filter((s) => s.faite && s.reps > 0)
    .map((serie) => ({
      serie,
      date: seance.date,
      chargeEffective: auPoidsDuCorps
        ? seance.poidsDeCorpsKg !== undefined
          ? seance.poidsDeCorpsKg + serie.charge
          : null
        : serie.charge,
    }));
}

// ─── Un point par séance (pour les graphiques) ───────────────────────
export interface PointSeance {
  seanceId: Id;
  date: DateJour;
  temps: number; // date en millisecondes, pour placer le point sur l'axe du temps
  chargeMax: number; // la plus grosse charge (ou le plus gros lest) de la séance
  unRM: number | null; // meilleur 1RM estimé de la séance
  volume: number | null; // Σ reps × charge
  totalReps: number;
}

/** Calcule un point par séance où l'exercice a au moins une série faite, du plus ancien au plus récent */
export function pointsParSeance(seances: Seance[], exercice: Exercice): PointSeance[] {
  const points: PointSeance[] = [];
  for (const seance of seances) {
    if (seance.statut !== 'terminee') continue;
    const faites = seriesFaites(seance, exercice);
    if (faites.length === 0) continue;

    // 1RM et volume ne sont calculables que si toutes les charges effectives sont connues
    const toutesConnues = faites.every((f) => f.chargeEffective !== null);
    const [a, m, j] = seance.date.split('-').map(Number);

    points.push({
      seanceId: seance.id,
      date: seance.date,
      temps: new Date(a, m - 1, j).getTime(),
      chargeMax: Math.max(...faites.map((f) => f.serie.charge)),
      unRM: toutesConnues
        ? arrondir(Math.max(...faites.map((f) => unRMEpley(f.chargeEffective!, f.serie.reps))))
        : null,
      volume: toutesConnues
        ? arrondir(faites.reduce((total, f) => total + f.serie.reps * f.chargeEffective!, 0))
        : null,
      totalReps: faites.reduce((total, f) => total + f.serie.reps, 0),
    });
  }
  return points.sort((p, q) => p.temps - q.temps);
}

// ─── Records personnels ──────────────────────────────────────────────
/** Un record : la série qui l'a établi */
export interface Exploit {
  charge: number; // charge saisie (lest pour le poids du corps)
  reps: number;
  date: DateJour;
  valeur?: number; // pour le 1RM : la valeur estimée
}

export interface Records {
  meilleureCharge?: Exploit; // la plus grosse charge (à égalité : le plus de reps)
  meilleur1RM?: Exploit; // le plus gros 1RM estimé
  /**
   * La meilleure série : celle avec le plus gros volume (reps × charge).
   * Au poids du corps sans poids de corps connu : celle avec le plus de reps.
   */
  meilleureSerie?: Exploit;
}

export function calculerRecords(seances: Seance[], exercice: Exercice): Records {
  const toutes = seances
    .filter((s) => s.statut === 'terminee')
    .flatMap((s) => seriesFaites(s, exercice));
  if (toutes.length === 0) return {};

  const versRecord = (f: SerieFaite, valeur?: number): Exploit => ({
    charge: f.serie.charge,
    reps: f.serie.reps,
    date: f.date,
    valeur,
  });

  // Meilleure charge
  let meilleureCharge = toutes[0];
  for (const f of toutes) {
    const c = f.serie.charge;
    const best = meilleureCharge.serie;
    if (c > best.charge || (c === best.charge && f.serie.reps > best.reps)) meilleureCharge = f;
  }

  // Meilleur 1RM (seulement pour les séries dont la charge effective est connue)
  let meilleur1RM: { f: SerieFaite; valeur: number } | undefined;
  for (const f of toutes) {
    if (f.chargeEffective === null) continue;
    const valeur = unRMEpley(f.chargeEffective, f.serie.reps);
    if (!meilleur1RM || valeur > meilleur1RM.valeur) meilleur1RM = { f, valeur };
  }

  // Meilleure série : au volume si toutes les charges sont connues, sinon aux reps
  const parVolume = toutes.every((f) => f.chargeEffective !== null);
  const score = (f: SerieFaite) =>
    parVolume ? f.serie.reps * f.chargeEffective! : f.serie.reps * 1000 + f.serie.charge;
  let meilleureSerie = toutes[0];
  for (const f of toutes) if (score(f) > score(meilleureSerie)) meilleureSerie = f;

  return {
    meilleureCharge: versRecord(meilleureCharge),
    meilleur1RM: meilleur1RM ? versRecord(meilleur1RM.f, arrondir(meilleur1RM.valeur)) : undefined,
    meilleureSerie: versRecord(
      meilleureSerie,
      parVolume ? arrondir(score(meilleureSerie)) : undefined,
    ),
  };
}
