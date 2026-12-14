// Fonctions pour créer, modifier et terminer des séances, et gérer les modèles.

import type {
  DateJour,
  Exercice,
  ExerciceDeSeance,
  Id,
  ModeleSeance,
  Seance,
  Serie,
} from '../types';
import { aujourdhui } from '../lib/dates';
import { nouvelId } from '../lib/id';
import { db } from './database';

/** Séries proposées pour un exercice jamais fait : 3 × 10 à 0 kg */
const SERIES_PAR_DEFAUT = [
  { reps: 10, charge: 0 },
  { reps: 10, charge: 0 },
  { reps: 10, charge: 0 },
];

/** Copie des séries (reps + charge) en séries neuves, non cochées */
function copierSeries(series: { reps: number; charge: number }[]): Serie[] {
  const base = series.length > 0 ? series : SERIES_PAR_DEFAUT;
  return base.map((s) => ({ id: nouvelId(), reps: s.reps, charge: s.charge, faite: false }));
}

/** La séance en cours (il y en a au plus une), ou undefined */
export function seanceEnCours(): Promise<Seance | undefined> {
  return db.seances.where('statut').equals('en_cours').first();
}

/**
 * « La dernière fois » : les séries faites lors de la dernière séance terminée
 * qui contenait cet exercice. saufSeanceId permet d'ignorer la séance actuelle.
 */
export async function dernieresSeries(
  exerciceId: Id,
  saufSeanceId?: Id,
): Promise<{ date: DateJour; series: Serie[] } | undefined> {
  const seance = await db.seances
    .orderBy('date')
    .reverse()
    .filter(
      (s) =>
        s.statut === 'terminee' &&
        s.id !== saufSeanceId &&
        s.exercices.some((e) => e.exerciceId === exerciceId),
    )
    .first();
  if (!seance) return undefined;

  const toutes = seance.exercices
    .filter((e) => e.exerciceId === exerciceId)
    .flatMap((e) => e.series);
  const faites = toutes.filter((s) => s.faite);
  return { date: seance.date, series: faites.length > 0 ? faites : toutes };
}

/** Le dernier poids de corps saisi, pour pré-remplir la nouvelle séance */
async function dernierPoidsDeCorps(): Promise<number | undefined> {
  const seance = await db.seances
    .orderBy('date')
    .reverse()
    .filter((s) => s.poidsDeCorpsKg !== undefined)
    .first();
  return seance?.poidsDeCorpsKg;
}

/**
 * Crée une nouvelle séance "en cours", vide ou à partir d'un modèle.
 * Avec un modèle, chaque exercice reprend les valeurs de la dernière fois
 * (ou celles du modèle si l'exercice n'a jamais été fait).
 */
export async function creerSeance(modele?: ModeleSeance): Promise<Id> {
  const exercices: ExerciceDeSeance[] = [];
  for (const m of modele?.exercices ?? []) {
    const precedent = await dernieresSeries(m.exerciceId);
    exercices.push({
      id: nouvelId(),
      exerciceId: m.exerciceId,
      reposSec: m.reposSec,
      series: copierSeries(precedent?.series ?? m.series),
    });
  }

  const maintenant = Date.now();
  const seance: Seance = {
    id: nouvelId(),
    date: aujourdhui(),
    nom: modele?.nom,
    exercices,
    poidsDeCorpsKg: await dernierPoidsDeCorps(),
    statut: 'en_cours',
    creeLe: maintenant,
    modifieLe: maintenant,
  };
  await db.seances.add(seance);
  return seance.id;
}

/**
 * Modifie une séance : on lit la version enregistrée, on la change avec la
 * fonction "changer", puis on la réenregistre. Le tout dans une "transaction",
 * pour que deux modifications rapides ne s'écrasent pas.
 */
export async function modifierSeance(id: Id, changer: (seance: Seance) => void): Promise<void> {
  await db.transaction('rw', db.seances, async () => {
    const seance = await db.seances.get(id);
    if (!seance) return;
    changer(seance);
    seance.modifieLe = Date.now();
    await db.seances.put(seance);
  });
}

/** Ajoute un exercice à la séance, pré-rempli avec les valeurs de la dernière fois */
export async function ajouterExerciceASeance(seanceId: Id, exercice: Exercice): Promise<void> {
  const precedent = await dernieresSeries(exercice.id, seanceId);
  await modifierSeance(seanceId, (s) => {
    s.exercices.push({
      id: nouvelId(),
      exerciceId: exercice.id,
      reposSec: exercice.reposParDefautSec,
      series: copierSeries(precedent?.series ?? []),
    });
  });
}

export async function terminerSeance(id: Id): Promise<void> {
  await modifierSeance(id, (s) => {
    s.statut = 'terminee';
  });
}

export async function supprimerSeance(id: Id): Promise<void> {
  await db.seances.delete(id);
}

/** Coche toutes les séries de la séance (pratique pour saisir une séance après coup) */
export async function toutCocher(id: Id): Promise<void> {
  await modifierSeance(id, (s) =>
    s.exercices.forEach((e) => e.series.forEach((serie) => (serie.faite = true))),
  );
}

/**
 * Refaire une séance passée : crée une nouvelle séance "en cours", datée d'aujourd'hui,
 * avec les mêmes exercices et les mêmes séries (non cochées).
 * Renvoie null si une séance est déjà en cours (on n'en a qu'une à la fois).
 */
export async function dupliquerSeance(source: Seance): Promise<Id | null> {
  if (await seanceEnCours()) return null;

  const maintenant = Date.now();
  const copie: Seance = {
    id: nouvelId(),
    date: aujourdhui(),
    nom: source.nom,
    exercices: source.exercices.map((e) => ({
      id: nouvelId(),
      exerciceId: e.exerciceId,
      reposSec: e.reposSec,
      series: copierSeries(e.series),
    })),
    poidsDeCorpsKg: await dernierPoidsDeCorps(),
    statut: 'en_cours',
    creeLe: maintenant,
    modifieLe: maintenant,
  };
  await db.seances.add(copie);
  return copie.id;
}

// ─── Modèles de séance ───────────────────────────────────────────────

export async function enregistrerCommeModele(seance: Seance, nom: string): Promise<void> {
  const modele: ModeleSeance = {
    id: nouvelId(),
    nom: nom.trim(),
    exercices: seance.exercices.map((e) => ({
      exerciceId: e.exerciceId,
      reposSec: e.reposSec,
      series: e.series.map((s) => ({ reps: s.reps, charge: s.charge })),
    })),
    creeLe: Date.now(),
  };
  await db.modeles.add(modele);
}

export async function supprimerModele(id: Id): Promise<void> {
  await db.modeles.delete(id);
}
