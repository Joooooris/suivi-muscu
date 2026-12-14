// Fonctions pour ajouter, modifier, supprimer et restaurer des exercices.

import type { Exercice, GroupeMusculaire, Id, Materiel } from '../types';
import { nouvelId } from '../lib/id';
import { db } from './database';

/** Ce que l'utilisateur remplit dans le formulaire d'exercice */
export interface DonneesExercice {
  nom: string;
  groupe: GroupeMusculaire;
  materiel: Materiel;
  reposParDefautSec: number;
}

/** Vérifie qu'aucun autre exercice ne porte déjà ce nom (sans tenir compte des majuscules). */
export async function nomDejaPris(nom: string, saufId?: Id): Promise<boolean> {
  const cible = nom.trim().toLocaleLowerCase('fr');
  const tous = await db.exercices.toArray();
  return tous.some((e) => e.id !== saufId && e.nom.trim().toLocaleLowerCase('fr') === cible);
}

export async function ajouterExercice(donnees: DonneesExercice): Promise<void> {
  await db.exercices.add({
    ...donnees,
    nom: donnees.nom.trim(),
    id: nouvelId(),
    archive: false,
    predefini: false,
    creeLe: Date.now(),
  });
}

export async function modifierExercice(id: Id, donnees: DonneesExercice): Promise<void> {
  await db.exercices.update(id, { ...donnees, nom: donnees.nom.trim() });
}

/** L'exercice apparaît-il dans au moins une séance ou un modèle ? */
async function estUtilise(id: Id): Promise<boolean> {
  const dansSeance = await db.seances
    .filter((s) => s.exercices.some((e) => e.exerciceId === id))
    .count();
  if (dansSeance > 0) return true;
  const dansModele = await db.modeles
    .filter((m) => m.exercices.some((e) => e.exerciceId === id))
    .count();
  return dansModele > 0;
}

/**
 * Supprime un exercice.
 * S'il a déjà servi, on l'archive à la place : il disparaît de la liste
 * mais l'historique et les graphiques restent intacts.
 */
export async function supprimerExercice(id: Id): Promise<'supprime' | 'archive'> {
  if (await estUtilise(id)) {
    await db.exercices.update(id, { archive: true });
    return 'archive';
  }
  await db.exercices.delete(id);
  return 'supprime';
}

export async function restaurerExercice(id: Id): Promise<void> {
  await db.exercices.update(id, { archive: false });
}

/** Trie des exercices par ordre alphabétique français (é rangé avec e, etc.) */
export function trierParNom(liste: Exercice[]): Exercice[] {
  return [...liste].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
}
