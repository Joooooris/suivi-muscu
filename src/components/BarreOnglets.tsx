// Barre de navigation fixée en bas de l'écran.

import { NavLink } from 'react-router';

const ONGLETS = [
  { chemin: '/seance', icone: '🏋️', libelle: 'Séance' },
  { chemin: '/historique', icone: '📅', libelle: 'Historique' },
  { chemin: '/progres', icone: '📈', libelle: 'Progrès' },
  { chemin: '/exercices', icone: '📋', libelle: 'Exercices' },
  { chemin: '/reglages', icone: '⚙️', libelle: 'Réglages' },
];

export default function BarreOnglets() {
  return (
    <nav className="barre-onglets">
      {ONGLETS.map((o) => (
        // NavLink ajoute automatiquement la classe "active" sur l'onglet de la page affichée
        <NavLink key={o.chemin} to={o.chemin} className="onglet">
          <span className="onglet-icone" aria-hidden="true">
            {o.icone}
          </span>
          <span>{o.libelle}</span>
        </NavLink>
      ))}
    </nav>
  );
}
