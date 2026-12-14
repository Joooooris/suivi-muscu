// Contenu modifiable d'une séance : nom, date, poids de corps, exercices, note.
// Ce même éditeur servira aussi à modifier une séance passée (étape 3 : historique).

import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import ChampNombre from '../components/ChampNombre';
import ChampTexte from '../components/ChampTexte';
import { db } from '../db/database';
import { ajouterExerciceASeance, modifierSeance } from '../db/seances';
import type { Exercice, Seance } from '../types';
import CarteExercice from './CarteExercice';
import ChoixExercice from './ChoixExercice';

interface Props {
  seance: Seance;
  /** true = modification d'une séance passée : pas de chrono, pas de « dernière fois » */
  historique?: boolean;
}

export default function EditeurSeance({ seance, historique = false }: Props) {
  // Toute la bibliothèque (archivés compris : une vieille séance peut en contenir)
  const exercices = useLiveQuery(() => db.exercices.toArray(), []);
  const [choixOuvert, setChoixOuvert] = useState(false);

  const parId = new Map((exercices ?? []).map((e) => [e.id, e]));

  function modifier(changer: (s: Seance) => void) {
    void modifierSeance(seance.id, changer);
  }

  async function ajouter(exercice: Exercice) {
    setChoixOuvert(false);
    await ajouterExerciceASeance(seance.id, exercice);
  }

  return (
    <>
      <div className="carte">
        <label className="champ">
          <span>Nom de la séance (facultatif)</span>
          <ChampTexte
            valeur={seance.nom ?? ''}
            placeholder="ex. Dos / Biceps"
            onChange={(t) => modifier((s) => (s.nom = t || undefined))}
          />
        </label>
        <div className="deux-colonnes">
          <label className="champ">
            <span>Date</span>
            <input
              type="date"
              value={seance.date}
              onChange={(e) => e.target.value && modifier((s) => (s.date = e.target.value))}
            />
          </label>
          <label className="champ">
            <span>Poids de corps (kg)</span>
            <ChampNombre
              libelle="Poids de corps"
              facultatif
              placeholder="—"
              valeur={seance.poidsDeCorpsKg}
              onChange={(v) => modifier((s) => (s.poidsDeCorpsKg = v))}
            />
          </label>
        </div>
      </div>

      {seance.exercices.length === 0 && (
        <p className="texte-discret">Aucun exercice pour l'instant. Ajoute ton premier exercice :</p>
      )}

      {seance.exercices.map((bloc, i) => (
        <CarteExercice
          key={bloc.id}
          seanceId={seance.id}
          bloc={bloc}
          exercice={parId.get(bloc.exerciceId)}
          position={i}
          total={seance.exercices.length}
          historique={historique}
        />
      ))}

      <button className="bouton secondaire" onClick={() => setChoixOuvert(true)}>
        + Ajouter un exercice
      </button>

      <label className="champ">
        <span>Note sur la séance</span>
        <ChampTexte
          multiligne
          placeholder="Forme du jour, sommeil, douleurs…"
          valeur={seance.note ?? ''}
          onChange={(t) => modifier((s) => (s.note = t || undefined))}
        />
      </label>

      {choixOuvert && <ChoixExercice onChoisir={ajouter} onFermer={() => setChoixOuvert(false)} />}
    </>
  );
}
