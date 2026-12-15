// Formulaire pour créer un exercice ou modifier un exercice existant.

import { useState, type FormEvent } from 'react';
import ChoixPuces from '../components/ChoixPuces';
import Modale from '../components/Modale';
import {
  ajouterExercice,
  modifierExercice,
  nomDejaPris,
  supprimerExercice,
} from '../db/exercices';
import { formaterDuree, GROUPES, MATERIELS, PRESETS_REPOS } from '../lib/libelles';
import { oublierHistoriqueSaisie } from '../lib/saisie';
import type { Exercice, GroupeMusculaire, Materiel } from '../types';

interface Props {
  /** Exercice à modifier. Absent = création d'un nouvel exercice. */
  exercice?: Exercice;
  onFermer: () => void;
}

const REPOS_MIN = 15;
const REPOS_MAX = 600; // 10 minutes

export default function FormulaireExercice({ exercice, onFermer }: Props) {
  // Valeurs du formulaire (pré-remplies si on modifie un exercice existant)
  const [nom, setNom] = useState(exercice?.nom ?? '');
  const [groupe, setGroupe] = useState<GroupeMusculaire>(exercice?.groupe ?? 'dos');
  const [materiel, setMateriel] = useState<Materiel>(exercice?.materiel ?? 'halteres');
  const [repos, setRepos] = useState(exercice?.reposParDefautSec ?? 90);
  const [erreur, setErreur] = useState('');

  function ajusterRepos(delta: number) {
    setRepos((r) => Math.min(REPOS_MAX, Math.max(REPOS_MIN, r + delta)));
  }

  async function enregistrer(e: FormEvent) {
    e.preventDefault(); // empêche le rechargement de la page
    if (!nom.trim()) {
      setErreur("Donne un nom à l'exercice.");
      return;
    }
    if (await nomDejaPris(nom, exercice?.id)) {
      setErreur('Un exercice porte déjà ce nom (regarde aussi dans les exercices archivés).');
      return;
    }
    const donnees = { nom, groupe, materiel, reposParDefautSec: repos };
    if (exercice) {
      await modifierExercice(exercice.id, donnees);
    } else {
      await ajouterExercice(donnees);
    }
    onFermer();
  }

  async function supprimer() {
    if (!exercice) return;
    if (!window.confirm(`Supprimer « ${exercice.nom} » ?`)) return;
    const resultat = await supprimerExercice(exercice.id);
    if (resultat === 'archive') {
      window.alert(
        'Cet exercice a déjà été utilisé : il est archivé pour garder ton historique. ' +
          'Tu peux le restaurer en bas de la liste.',
      );
    }
    onFermer();
  }

  return (
    <Modale titre={exercice ? "Modifier l'exercice" : 'Nouvel exercice'} onFermer={onFermer}>
      <form onSubmit={enregistrer} className="formulaire">
        <label className="champ">
          <span>Nom</span>
          <input
            type="text"
            value={nom}
            onChange={(e) => {
              setNom(e.target.value);
              setErreur('');
            }}
            placeholder="ex. Tirage vertical"
            autoFocus={!exercice}
            autoCapitalize="sentences"
            onBlur={(e) => oublierHistoriqueSaisie(e.target)}
          />
        </label>

        <div className="champ">
          <span>Groupe musculaire</span>
          <ChoixPuces options={GROUPES} valeur={groupe} onChange={setGroupe} />
        </div>

        <div className="champ">
          <span>Matériel</span>
          <ChoixPuces options={MATERIELS} valeur={materiel} onChange={setMateriel} />
          {materiel === 'poids_du_corps' && (
            <p className="aide">
              La charge saisie sera le lest : 0 = poids du corps seul, valeur négative = assistance
              avec élastique.
            </p>
          )}
        </div>

        <div className="champ">
          <span>Repos par défaut</span>
          <ChoixPuces
            options={PRESETS_REPOS.map((s) => ({ valeur: s, libelle: formaterDuree(s) }))}
            valeur={repos}
            onChange={setRepos}
          />
          <div className="reglage-duree">
            <button type="button" className="bouton secondaire" onClick={() => ajusterRepos(-15)}>
              −15 s
            </button>
            <strong>{formaterDuree(repos)}</strong>
            <button type="button" className="bouton secondaire" onClick={() => ajusterRepos(15)}>
              +15 s
            </button>
          </div>
        </div>

        {erreur && <p className="erreur">{erreur}</p>}

        <button type="submit" className="bouton principal">
          Enregistrer
        </button>
        {exercice && (
          <button type="button" className="bouton danger" onClick={supprimer}>
            Supprimer l'exercice
          </button>
        )}
      </form>
    </Modale>
  );
}
