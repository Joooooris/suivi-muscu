// Onglet "Exercices" : la bibliothèque d'exercices, classée par groupe musculaire.

import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import ChoixPuces from '../components/ChoixPuces';
import { db } from '../db/database';
import { restaurerExercice, trierParNom } from '../db/exercices';
import { formaterDuree, GROUPES, libelleGroupe, libelleMateriel } from '../lib/libelles';
import type { Exercice, GroupeMusculaire } from '../types';
import FormulaireExercice from './FormulaireExercice';

type Filtre = GroupeMusculaire | 'tous';

export default function ExercicesPage() {
  // useLiveQuery relit la base automatiquement à chaque changement : la liste reste à jour.
  const exercices = useLiveQuery(() => db.exercices.toArray(), []);

  const [filtre, setFiltre] = useState<Filtre>('tous');
  // Exercice ouvert dans le formulaire : 'nouveau', un exercice existant, ou null (formulaire fermé)
  const [edition, setEdition] = useState<Exercice | 'nouveau' | null>(null);
  const [voirArchives, setVoirArchives] = useState(false);

  if (!exercices) return <p className="texte-discret">Chargement…</p>;

  const actifs = trierParNom(exercices.filter((e) => !e.archive));
  const archives = trierParNom(exercices.filter((e) => e.archive));

  // Puces de filtre : "Tous" + les groupes qui contiennent au moins un exercice
  const optionsFiltre: { valeur: Filtre; libelle: string }[] = [
    { valeur: 'tous', libelle: 'Tous' },
    ...GROUPES.filter((g) => actifs.some((e) => e.groupe === g.valeur)),
  ];

  // Exercices regroupés par groupe musculaire, dans l'ordre de la liste GROUPES
  const sections = GROUPES.filter((g) => filtre === 'tous' || g.valeur === filtre)
    .map((g) => ({ ...g, liste: actifs.filter((e) => e.groupe === g.valeur) }))
    .filter((s) => s.liste.length > 0);

  return (
    <section>
      <h1>Exercices</h1>

      <button className="bouton principal" onClick={() => setEdition('nouveau')}>
        + Ajouter un exercice
      </button>

      <div className="defilant">
        <ChoixPuces options={optionsFiltre} valeur={filtre} onChange={setFiltre} />
      </div>

      {sections.length === 0 && <p className="texte-discret">Aucun exercice dans ce groupe.</p>}

      {sections.map((s) => (
        <div key={s.valeur} className="groupe">
          <h2 className="titre-groupe">{s.libelle}</h2>
          <ul className="liste">
            {s.liste.map((e) => (
              <li key={e.id}>
                <button className="ligne" onClick={() => setEdition(e)}>
                  <span className="ligne-titre">{e.nom}</span>
                  <span className="ligne-detail">
                    {libelleMateriel(e.materiel)} · repos {formaterDuree(e.reposParDefautSec)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {/* Exercices archivés (supprimés mais déjà utilisés dans des séances) */}
      {archives.length > 0 && (
        <div className="groupe">
          <button className="bouton secondaire" onClick={() => setVoirArchives(!voirArchives)}>
            {voirArchives ? 'Masquer' : 'Voir'} les exercices archivés ({archives.length})
          </button>
          {voirArchives && (
            <ul className="liste">
              {archives.map((e) => (
                <li key={e.id} className="ligne ligne-archivee">
                  <span>
                    <span className="ligne-titre">{e.nom}</span>
                    <span className="ligne-detail">{libelleGroupe(e.groupe)}</span>
                  </span>
                  <button className="bouton secondaire petit" onClick={() => restaurerExercice(e.id)}>
                    Restaurer
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {edition && (
        <FormulaireExercice
          exercice={edition === 'nouveau' ? undefined : edition}
          onFermer={() => setEdition(null)}
        />
      )}
    </section>
  );
}
