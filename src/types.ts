// =====================================================================
//  MODÈLE DE DONNÉES
//  Ce fichier décrit la forme de toutes les informations enregistrées
//  sur le téléphone. Il ne contient aucune logique, seulement des "types".
// =====================================================================

// ─── Identifiants et dates ───────────────────────────────────────────
/** Identifiant unique (voir nouvelId() dans src/lib/id.ts) */
export type Id = string;
/** Jour au format "AAAA-MM-JJ" (ex. "2026-12-14") */
export type DateJour = string;
/** Instant précis en millisecondes (valeur de Date.now()) */
export type Timestamp = number;

// ─── 1. Exercices ────────────────────────────────────────────────────
export type GroupeMusculaire =
  | 'dos'
  | 'pectoraux'
  | 'epaules'
  | 'biceps'
  | 'triceps'
  | 'jambes'
  | 'abdos'
  | 'autre';

/**
 * Le matériel sert de catégorie, et dit aussi comment lire la charge :
 * pour 'poids_du_corps', la charge est le LEST ajouté
 * (0 = poids du corps seul, valeur négative = assistance avec élastique).
 */
export type Materiel =
  | 'poids_du_corps'
  | 'barre'
  | 'halteres'
  | 'machine'
  | 'poulie'
  | 'autre';

export interface Exercice {
  id: Id;
  nom: string; // ex. "Traction supination"
  groupe: GroupeMusculaire;
  materiel: Materiel;
  reposParDefautSec: number; // durée de repos proposée pour cet exercice
  archive: boolean; // true = masqué de la liste, mais conservé dans l'historique
  predefini: boolean; // true = fait partie de la liste de départ
  creeLe: Timestamp;
}

// ─── 2. Séances ──────────────────────────────────────────────────────
export interface Serie {
  id: Id;
  reps: number;
  charge: number; // kg, décimales permises (ex. 1,25)
  faite: boolean; // cochée pendant la séance (seules les séries faites comptent dans les stats)
}

export interface ExerciceDeSeance {
  id: Id;
  exerciceId: Id; // lien vers un Exercice
  series: Serie[]; // chaque série a ses propres reps / charge
  reposSec: number; // repos utilisé ici (copié du défaut de l'exercice)
  note?: string;
}

export interface Seance {
  id: Id;
  date: DateJour;
  nom?: string; // ex. "Dos / Biceps"
  exercices: ExerciceDeSeance[]; // l'ordre du tableau = l'ordre d'affichage
  note?: string;
  /** Poids de corps du jour : sert aux calculs (1RM, volume) des exercices au poids du corps */
  poidsDeCorpsKg?: number;
  statut: 'en_cours' | 'terminee';
  creeLe: Timestamp;
  modifieLe: Timestamp;
}

// ─── Modèles de séance ───────────────────────────────────────────────
export interface ModeleSeance {
  id: Id;
  nom: string;
  exercices: {
    exerciceId: Id;
    series: { reps: number; charge: number }[];
    reposSec: number;
  }[];
  creeLe: Timestamp;
}

// ─── Réglages (un seul enregistrement, d'identifiant 'reglages') ─────
export interface Reglages {
  id: 'reglages';
  chronoAuto: boolean; // lancer le repos dès qu'on coche une série
  vibration: boolean;
  son: boolean;
  sonMemeEnSilencieux: boolean; // le bip sonne même si l'iPhone est en mode silencieux
  minuteurIphone: boolean; // afficher le bouton qui lance le minuteur de l'iPhone
  nomRaccourci: string; // nom du Raccourci Apple qui démarre ce minuteur
  derniereSauvegarde?: Timestamp; // pour le rappel « plus de 2 semaines »
}

// ─── Chrono (gardé dans localStorage : survit à un rechargement) ─────
export interface EtatChrono {
  finA: Timestamp; // temps restant = finA − Date.now()
  dureeSec: number; // durée totale, pour la barre de progression
  nomExercice?: string; // affiché sous le décompte
}

// ─── Fichier de sauvegarde JSON ──────────────────────────────────────
export interface FichierSauvegarde {
  app: 'suivi-muscu';
  version: 1; // permettra de faire évoluer le format plus tard
  exporteLe: string; // date ISO
  exercices: Exercice[];
  seances: Seance[];
  modeles: ModeleSeance[];
  reglages: Reglages;
}
