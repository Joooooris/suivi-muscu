// =====================================================================
//  SAUVEGARDE ET RESTAURATION (fichier JSON)
//  Les données vivent sur le téléphone : un nettoyage du navigateur ou un
//  changement de téléphone peut les effacer. Le fichier de sauvegarde permet
//  de tout récupérer.
// =====================================================================

import type { FichierSauvegarde } from '../types';
import { aujourdhui } from '../lib/dates';
import { db, REGLAGES_PAR_DEFAUT } from './database';
import { modifierReglages } from './reglages';

/** Rassemble toutes les données de l'app dans un seul objet */
async function creerSauvegarde(): Promise<FichierSauvegarde> {
  const reglages = await db.reglages.get('reglages');
  return {
    app: 'suivi-muscu',
    version: 1,
    exporteLe: new Date().toISOString(),
    exercices: await db.exercices.toArray(),
    seances: await db.seances.toArray(),
    modeles: await db.modeles.toArray(),
    reglages: { ...REGLAGES_PAR_DEFAUT, ...reglages },
  };
}

/**
 * Crée le fichier de sauvegarde et le donne à l'utilisateur :
 * - sur téléphone : ouvre le menu de partage (ex. « Enregistrer dans Fichiers » sur iPhone) ;
 * - sur ordinateur : télécharge le fichier.
 * Renvoie 'annule' si l'utilisateur a fermé le menu de partage sans rien choisir.
 */
export async function exporterDonnees(): Promise<'fait' | 'annule'> {
  const donnees = await creerSauvegarde();
  const fichier = new File([JSON.stringify(donnees)], `suivi-muscu-${aujourdhui()}.json`, {
    type: 'application/json',
  });

  const ecranTactile = navigator.maxTouchPoints > 0;
  if (ecranTactile && navigator.canShare?.({ files: [fichier] })) {
    try {
      await navigator.share({ files: [fichier], title: 'Sauvegarde Suivi Muscu' });
    } catch (erreur) {
      if (erreur instanceof DOMException && erreur.name === 'AbortError') return 'annule';
      throw erreur;
    }
  } else {
    // Téléchargement classique : un lien invisible sur lequel on "clique"
    const adresse = URL.createObjectURL(fichier);
    const lien = document.createElement('a');
    lien.href = adresse;
    lien.download = fichier.name;
    document.body.appendChild(lien);
    lien.click();
    lien.remove();
    setTimeout(() => URL.revokeObjectURL(adresse), 1000);
  }

  await modifierReglages({ derniereSauvegarde: Date.now() });
  return 'fait';
}

/**
 * Lit et vérifie le contenu d'un fichier de sauvegarde.
 * En cas de problème, lance une erreur avec un message clair (en français).
 */
export function lireSauvegarde(texte: string): FichierSauvegarde {
  let contenu: unknown;
  try {
    contenu = JSON.parse(texte);
  } catch {
    throw new Error("Ce fichier n'est pas lisible (ce n'est pas un fichier JSON valide).");
  }

  const f = contenu as Partial<FichierSauvegarde> | null;
  if (!f || f.app !== 'suivi-muscu') {
    throw new Error("Ce fichier n'est pas une sauvegarde de Suivi Muscu.");
  }
  if (f.version !== 1) {
    throw new Error('Cette sauvegarde vient d’une version de l’app plus récente : mets l’app à jour.');
  }
  if (!Array.isArray(f.exercices) || !Array.isArray(f.seances) || !Array.isArray(f.modeles)) {
    throw new Error('Ce fichier de sauvegarde est incomplet.');
  }
  // Vérification légère de chaque élément, pour ne pas importer un fichier abîmé
  const exercicesOk = f.exercices.every((e) => typeof e?.id === 'string' && typeof e?.nom === 'string');
  const seancesOk = f.seances.every(
    (s) => typeof s?.id === 'string' && typeof s?.date === 'string' && Array.isArray(s?.exercices),
  );
  if (!exercicesOk || !seancesOk) {
    throw new Error('Ce fichier de sauvegarde semble abîmé : rien n’a été modifié.');
  }
  return f as FichierSauvegarde;
}

/** Remplace TOUTES les données de l'app par celles de la sauvegarde */
export async function restaurerSauvegarde(sauvegarde: FichierSauvegarde): Promise<void> {
  // Une seule "transaction" : si quelque chose échoue, rien n'est effacé
  await db.transaction('rw', db.exercices, db.seances, db.modeles, db.reglages, async () => {
    await db.exercices.clear();
    await db.seances.clear();
    await db.modeles.clear();
    await db.reglages.clear();
    await db.exercices.bulkAdd(sauvegarde.exercices);
    await db.seances.bulkAdd(sauvegarde.seances);
    await db.modeles.bulkAdd(sauvegarde.modeles);
    await db.reglages.put({
      ...REGLAGES_PAR_DEFAUT,
      ...sauvegarde.reglages,
      id: 'reglages',
      // Les données correspondent maintenant exactement à cette sauvegarde
      derniereSauvegarde: Date.parse(sauvegarde.exporteLe) || Date.now(),
    });
  });
}
