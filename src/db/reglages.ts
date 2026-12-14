// Lecture et modification des réglages de l'app.

import { useLiveQuery } from 'dexie-react-hooks';
import type { Reglages } from '../types';
import { db, REGLAGES_PAR_DEFAUT } from './database';

/**
 * Donne les réglages actuels (et se met à jour tout seul s'ils changent).
 * Les valeurs par défaut complètent les réglages enregistrés : un réglage
 * ajouté dans une nouvelle version de l'app a donc toujours une valeur.
 */
export function useReglages(): Reglages {
  const enregistres = useLiveQuery(() => db.reglages.get('reglages'), []);
  return { ...REGLAGES_PAR_DEFAUT, ...enregistres };
}

export async function modifierReglages(changements: Partial<Omit<Reglages, 'id'>>): Promise<void> {
  await db.transaction('rw', db.reglages, async () => {
    const actuels = await db.reglages.get('reglages');
    await db.reglages.put({ ...REGLAGES_PAR_DEFAUT, ...actuels, ...changements, id: 'reglages' });
  });
}
