// Champ de texte (une ligne ou plusieurs) enregistré automatiquement à chaque frappe.
//
// Il garde son propre texte pendant la saisie : sinon, le temps que la base
// de données réponde, des lettres pourraient sauter ou le curseur se déplacer.

import { useEffect, useState, type ChangeEvent, type FocusEvent } from 'react';
import { fermerClavierSurEntree, oublierHistoriqueSaisie } from '../lib/saisie';

interface Props {
  valeur: string;
  onChange: (texte: string) => void;
  libelle?: string;
  placeholder?: string;
  multiligne?: boolean;
}

export default function ChampTexte({ valeur, onChange, libelle, placeholder, multiligne }: Props) {
  const [texte, setTexte] = useState(valeur);
  const [enSaisie, setEnSaisie] = useState(false);

  // Hors saisie, le champ suit la valeur enregistrée
  useEffect(() => {
    if (!enSaisie) setTexte(valeur);
  }, [valeur, enSaisie]);

  const proprietes = {
    value: texte,
    placeholder,
    'aria-label': libelle,
    onFocus: () => setEnSaisie(true),
    onBlur: (e: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      oublierHistoriqueSaisie(e.target); // évite « Annuler la saisie » en secouant l'iPhone
      setEnSaisie(false);
    },
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setTexte(e.target.value);
      onChange(e.target.value);
    },
  };

  return multiligne ? (
    <textarea rows={2} {...proprietes} />
  ) : (
    <input
      type="text"
      autoCapitalize="sentences"
      enterKeyHint="done"
      onKeyDown={fermerClavierSurEntree}
      {...proprietes}
    />
  );
}
