// Petit bandeau discret : "pense à sauvegarder" si la dernière sauvegarde date
// de plus de 2 semaines. Il ne s'affiche jamais pendant une séance en cours.

import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useLocation } from 'react-router';
import { db } from '../db/database';
import { exporterDonnees } from '../db/sauvegarde';
import { seanceEnCours } from '../db/seances';
import { joursDepuis, versDate } from '../lib/dates';

const DELAI_JOURS = 14;
/** "Plus tard" masque le rappel pendant 3 jours */
const MASQUER_JOURS = 3;
const CLE_MASQUE = 'rappelSauvegardeMasqueJusqua';

export default function RappelSauvegarde() {
  const { pathname } = useLocation();
  const [masqueJusqua, setMasqueJusqua] = useState(() =>
    Number(localStorage.getItem(CLE_MASQUE) ?? 0),
  );

  const etat = useLiveQuery(async () => {
    const reglages = await db.reglages.get('reglages');
    // La plus ancienne séance terminée : sert de point de départ si on n'a jamais sauvegardé
    const premiere = await db.seances
      .orderBy('date')
      .filter((s) => s.statut === 'terminee')
      .first();
    return {
      derniereSauvegarde: reglages?.derniereSauvegarde,
      premiereSeance: premiere ? versDate(premiere.date).getTime() : undefined,
      enCours: Boolean(await seanceEnCours()),
    };
  }, []);

  if (!etat || etat.enCours || pathname === '/reglages') return null;
  if (Date.now() < masqueJusqua) return null;

  const reference = etat.derniereSauvegarde ?? etat.premiereSeance;
  if (reference === undefined) return null; // aucune séance : rien à sauvegarder
  const jours = joursDepuis(reference);
  if (jours < DELAI_JOURS) return null;

  function plusTard() {
    const jusqua = Date.now() + MASQUER_JOURS * 24 * 60 * 60 * 1000;
    localStorage.setItem(CLE_MASQUE, String(jusqua));
    setMasqueJusqua(jusqua);
  }

  return (
    <div className="rappel-sauvegarde" role="status">
      <span>
        💾{' '}
        {etat.derniereSauvegarde
          ? `Dernière sauvegarde il y a ${jours} jours.`
          : 'Tu n’as jamais sauvegardé tes données.'}
      </span>
      <div className="rappel-actions">
        <button className="bouton principal petit" onClick={() => void exporterDonnees()}>
          Sauvegarder
        </button>
        <button className="bouton secondaire petit" onClick={plusTard}>
          Plus tard
        </button>
      </div>
    </div>
  );
}
