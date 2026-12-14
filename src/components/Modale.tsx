// Panneau qui monte du bas de l'écran, par-dessus la page (pour les formulaires).

import type { ReactNode } from 'react';

interface Props {
  titre: string;
  onFermer: () => void;
  children: ReactNode;
}

export default function Modale({ titre, onFermer, children }: Props) {
  return (
    // Toucher le fond grisé ferme le panneau
    <div className="modale-fond" onClick={onFermer}>
      {/* stopPropagation : toucher l'intérieur du panneau ne le ferme pas */}
      <div
        className="modale"
        role="dialog"
        aria-modal="true"
        aria-label={titre}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modale-entete">
          <h2>{titre}</h2>
          <button className="bouton-icone" onClick={onFermer} aria-label="Fermer">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
