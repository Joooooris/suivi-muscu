// Outils pour les champs de saisie.
//
// Sur iPhone, secouer le téléphone propose « Annuler la saisie » tant qu'il reste
// une frappe à annuler. À la salle, le téléphone bouge souvent : on efface donc
// cet historique dès qu'on quitte un champ.

import type { KeyboardEvent } from 'react';

type Champ = HTMLInputElement | HTMLTextAreaElement;

/**
 * Oublie l'historique de frappe d'un champ : réécrire sa valeur par programme
 * remet à zéro ce que l'iPhone pourrait proposer d'annuler.
 */
export function oublierHistoriqueSaisie(champ: Champ): void {
  const valeur = champ.value;
  champ.value = valeur + ' ';
  champ.value = valeur;
}

/** Touche « OK » / Entrée du clavier : ferme le clavier (champs d'une seule ligne) */
export function fermerClavierSurEntree(e: KeyboardEvent<HTMLInputElement>): void {
  if (e.key === 'Enter') e.currentTarget.blur();
}
