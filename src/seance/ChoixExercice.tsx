// Panneau pour choisir un exercice à ajouter à la séance (avec recherche).

import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import Modale from '../components/Modale';
import { db } from '../db/database';
import { trierParNom } from '../db/exercices';
import { GROUPES, libelleMateriel } from '../lib/libelles';
import { oublierHistoriqueSaisie } from '../lib/saisie';
import type { Exercice } from '../types';

/** "Développé" → "developpe" : pour chercher sans se soucier des accents ni des majuscules */
function simplifier(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

interface Props {
  onChoisir: (exercice: Exercice) => void;
  onFermer: () => void;
}

export default function ChoixExercice({ onChoisir, onFermer }: Props) {
  const exercices = useLiveQuery(() => db.exercices.toArray(), []);
  const [recherche, setRecherche] = useState('');

  const visibles = trierParNom(
    (exercices ?? []).filter(
      (e) => !e.archive && simplifier(e.nom).includes(simplifier(recherche.trim())),
    ),
  );
  const sections = GROUPES.map((g) => ({
    ...g,
    liste: visibles.filter((e) => e.groupe === g.valeur),
  })).filter((s) => s.liste.length > 0);

  return (
    <Modale titre="Ajouter un exercice" onFermer={onFermer}>
      <input
        type="search"
        className="recherche"
        placeholder="Rechercher…"
        aria-label="Rechercher un exercice"
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
        onBlur={(e) => oublierHistoriqueSaisie(e.target)}
      />

      {sections.length === 0 && <p className="texte-discret">Aucun exercice trouvé.</p>}

      {sections.map((s) => (
        <div key={s.valeur} className="groupe">
          <h3 className="titre-groupe">{s.libelle}</h3>
          <ul className="liste">
            {s.liste.map((e) => (
              <li key={e.id}>
                <button className="ligne" onClick={() => onChoisir(e)}>
                  <span className="ligne-titre">{e.nom}</span>
                  <span className="ligne-detail">{libelleMateriel(e.materiel)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <p className="aide" style={{ marginTop: 16 }}>
        Pour créer un nouvel exercice, passe par l'onglet Exercices.
      </p>
    </Modale>
  );
}
