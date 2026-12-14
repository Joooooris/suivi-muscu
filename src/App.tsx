// Structure générale : la page affichée en haut, le chrono et la barre d'onglets en bas.
//
// On utilise un "HashRouter" : les adresses ressemblent à .../suivi-muscu/#/exercices.
// C'est indispensable sur GitHub Pages, qui afficherait une erreur 404
// si on rechargeait une adresse comme .../suivi-muscu/exercices.

import { lazy, Suspense } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router';
import BarreChrono from './chrono/BarreChrono';
import { ChronoProvider, useChrono } from './chrono/ChronoContext';
import BarreOnglets from './components/BarreOnglets';
import RappelSauvegarde from './components/RappelSauvegarde';
import DetailSeancePage from './pages/DetailSeancePage';
import ExercicesPage from './pages/ExercicesPage';
import HistoriquePage from './pages/HistoriquePage';
import ModifierSeancePage from './pages/ModifierSeancePage';

// La page Progrès contient la bibliothèque de graphiques, assez lourde :
// on ne la charge que lorsqu'on ouvre l'onglet, pour que l'app démarre plus vite.
const ProgresPage = lazy(() => import('./pages/ProgresPage'));
import ReglagesPage from './pages/ReglagesPage';
import SeancePage from './pages/SeancePage';

export default function App() {
  return (
    <HashRouter>
      <ChronoProvider>
        <Coquille />
      </ChronoProvider>
    </HashRouter>
  );
}

function Coquille() {
  const { etat } = useChrono();
  return (
    <>
      {/* Quand le chrono est affiché, on laisse plus de place en bas de la page */}
      <main className={etat ? 'contenu avec-chrono' : 'contenu'}>
        <RappelSauvegarde />
        <Routes>
          <Route path="/" element={<Navigate to="/seance" replace />} />
          <Route path="/seance" element={<SeancePage />} />
          <Route path="/historique" element={<HistoriquePage />} />
          <Route path="/historique/:id" element={<DetailSeancePage />} />
          <Route path="/historique/:id/modifier" element={<ModifierSeancePage />} />
          <Route
            path="/progres"
            element={
              <Suspense fallback={<p className="texte-discret">Chargement…</p>}>
                <ProgresPage />
              </Suspense>
            }
          />
          <Route path="/exercices" element={<ExercicesPage />} />
          <Route path="/reglages" element={<ReglagesPage />} />
          {/* Adresse inconnue : retour à la séance */}
          <Route path="*" element={<Navigate to="/seance" replace />} />
        </Routes>
      </main>
      <BarreChrono />
      <BarreOnglets />
    </>
  );
}
