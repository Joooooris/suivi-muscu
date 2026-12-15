// =====================================================================
//  BASE DE DONNÉES LOCALE (IndexedDB, via la bibliothèque Dexie)
//  Tout est enregistré sur le téléphone, rien n'est envoyé sur Internet.
// =====================================================================

import Dexie, { type EntityTable } from 'dexie';
import type { Exercice, ModeleSeance, Reglages, Seance } from '../types';
import { exercicesDeDepart } from './seed';

// Les "tables" de la base, comme les onglets d'un tableur.
export const db = new Dexie('suivi-muscu') as Dexie & {
  exercices: EntityTable<Exercice, 'id'>;
  seances: EntityTable<Seance, 'id'>;
  modeles: EntityTable<ModeleSeance, 'id'>;
  reglages: EntityTable<Reglages, 'id'>;
};

// Version 1 du schéma. On liste la clé ("id") et les champs sur lesquels on fait des recherches.
// Si on change ce schéma plus tard, il faudra ajouter un db.version(2) en dessous (sans effacer celui-ci).
db.version(1).stores({
  exercices: 'id, nom, groupe',
  seances: 'id, date, statut',
  modeles: 'id, nom',
  reglages: 'id',
});

// Réglages utilisés au premier lancement.
export const REGLAGES_PAR_DEFAUT: Reglages = {
  id: 'reglages',
  chronoAuto: true,
  vibration: true,
  son: true,
  sonMemeEnSilencieux: true,
  minuteurIphone: false,
  nomRaccourci: 'Repos muscu',
};

// "populate" ne s'exécute qu'une seule fois : quand la base est créée pour la première fois.
db.on('populate', async (tx) => {
  await tx.table('exercices').bulkAdd(exercicesDeDepart());
  await tx.table('reglages').add(REGLAGES_PAR_DEFAUT);
});
