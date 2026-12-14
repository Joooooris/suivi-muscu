// Réglage d'une valeur avec deux gros boutons − et +.
//
// Le compteur n'envoie pas la nouvelle valeur, mais le CHANGEMENT (ex. −2,5).
// Ainsi, plusieurs appuis rapides s'additionnent bien, même si l'affichage
// n'a pas encore eu le temps de se mettre à jour entre deux appuis.

import { formaterNombre } from '../lib/nombres';

interface Props {
  libelle: string;
  valeur: number;
  onAjuster: (changement: number) => void;
  pas: number; // de combien − et + changent la valeur
  min?: number; // en dessous, le bouton − est grisé
  max?: number; // au-dessus, le bouton + est grisé
  affichage?: string; // texte affiché à la place du nombre (ex. "1 min 30")
}

export default function Compteur({
  libelle,
  valeur,
  onAjuster,
  pas,
  min = -Infinity,
  max = Infinity,
  affichage,
}: Props) {
  return (
    <div className="compteur">
      <span className="compteur-libelle">{libelle}</span>
      <div className="compteur-ligne">
        <button
          type="button"
          onClick={() => onAjuster(-pas)}
          disabled={valeur <= min}
          aria-label={`${libelle} : moins`}
        >
          −
        </button>
        <span className="compteur-valeur">{affichage ?? formaterNombre(valeur)}</span>
        <button
          type="button"
          onClick={() => onAjuster(pas)}
          disabled={valeur >= max}
          aria-label={`${libelle} : plus`}
        >
          +
        </button>
      </div>
    </div>
  );
}
