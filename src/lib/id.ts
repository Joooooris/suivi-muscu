import type { Id } from '../types';

/**
 * Crée un identifiant unique.
 * crypto.randomUUID() n'existe que sur une page sécurisée (https ou localhost).
 * Si on teste l'app depuis le téléphone via l'adresse du PC (http://192.168…),
 * on utilise une solution de secours.
 */
export function nouvelId(): Id {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}
