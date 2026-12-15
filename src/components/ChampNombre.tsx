// Champ de saisie d'un nombre, qui accepte la virgule (12,5).
//
// Le champ garde son propre texte pendant la frappe (ex. "12," en cours de saisie)
// et n'envoie la valeur que lorsqu'elle forme un nombre valide.

import { useEffect, useState } from 'react';
import { arrondir, formaterNombre, lireNombre } from '../lib/nombres';
import { fermerClavierSurEntree, oublierHistoriqueSaisie } from '../lib/saisie';

interface Props {
  valeur: number | undefined;
  onChange: (valeur: number | undefined) => void;
  libelle: string; // lu par les lecteurs d'écran
  negatifPermis?: boolean; // ex. lest négatif = élastique
  facultatif?: boolean; // champ vide autorisé (envoie undefined)
  placeholder?: string;
}

export default function ChampNombre({
  valeur,
  onChange,
  libelle,
  negatifPermis = false,
  facultatif = false,
  placeholder,
}: Props) {
  const [texte, setTexte] = useState(formaterNombre(valeur));

  // Si la valeur change ailleurs (ex. boutons − / +), on met le champ à jour
  useEffect(() => {
    const affiche = lireNombre(texte) ?? undefined;
    if (affiche !== valeur) setTexte(formaterNombre(valeur));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valeur]);

  function auChangement(nouveau: string) {
    setTexte(nouveau);
    const n = lireNombre(nouveau);
    if (n === null) {
      if (facultatif && nouveau.trim() === '') onChange(undefined);
      return;
    }
    if (n < 0 && !negatifPermis) return;
    onChange(arrondir(n));
  }

  return (
    <input
      type="text"
      // Clavier numérique. Pour les valeurs négatives, l'iPhone n'a pas de touche "−"
      // sur le clavier numérique : on affiche alors le clavier normal.
      inputMode={negatifPermis ? 'text' : 'decimal'}
      className="champ-nombre"
      aria-label={libelle}
      placeholder={placeholder}
      value={texte}
      onFocus={(e) => e.target.select()}
      onChange={(e) => auChangement(e.target.value)}
      enterKeyHint="done"
      onKeyDown={fermerClavierSurEntree}
      onBlur={(e) => {
        const propre = formaterNombre(valeur);
        e.target.value = propre;
        oublierHistoriqueSaisie(e.target); // évite « Annuler la saisie » en secouant l'iPhone
        setTexte(propre);
      }}
    />
  );
}
