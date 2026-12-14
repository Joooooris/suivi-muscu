// Onglet "Séance" :
// - s'il y a une séance en cours, on l'affiche ;
// - sinon, on propose d'en démarrer une (vide ou à partir d'un modèle).

import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useChrono } from '../chrono/ChronoContext';
import { db } from '../db/database';
import {
  creerSeance,
  enregistrerCommeModele,
  seanceEnCours,
  supprimerModele,
  supprimerSeance,
  terminerSeance,
  toutCocher,
} from '../db/seances';
import { useEcranAllume } from '../lib/appareil';
import { formaterDateLongue } from '../lib/dates';
import EditeurSeance from '../seance/EditeurSeance';
import type { ModeleSeance, Seance } from '../types';

export default function SeancePage() {
  // undefined = chargement ; null = aucune séance en cours
  const enCours = useLiveQuery(async () => (await seanceEnCours()) ?? null, []);
  const [message, setMessage] = useState('');

  // Pendant une séance, l'écran ne se met pas en veille
  useEcranAllume(Boolean(enCours));

  if (enCours === undefined) return <p className="texte-discret">Chargement…</p>;
  if (enCours === null) return <Accueil message={message} />;
  return <SeanceEnCours seance={enCours} onTerminee={setMessage} />;
}

// ─── Écran d'accueil : démarrer une séance ───────────────────────────
function Accueil({ message }: { message: string }) {
  const modeles = useLiveQuery(() => db.modeles.orderBy('nom').toArray(), []);
  const exercices = useLiveQuery(() => db.exercices.toArray(), []);
  const nomExercice = new Map((exercices ?? []).map((e) => [e.id, e.nom]));

  function supprimer(modele: ModeleSeance) {
    if (window.confirm(`Supprimer le modèle « ${modele.nom} » ?`)) void supprimerModele(modele.id);
  }

  return (
    <section>
      <h1>Séance</h1>
      {message && <p className="bandeau-succes">{message}</p>}

      <button className="bouton principal" onClick={() => void creerSeance()}>
        Démarrer une séance vide
      </button>

      <div className="groupe">
        <h2 className="titre-groupe">Mes modèles</h2>
        {modeles?.length === 0 && (
          <p className="texte-discret">
            Pendant une séance, touche « Enregistrer comme modèle » pour pouvoir la relancer ici en
            un clic.
          </p>
        )}
        {modeles && modeles.length > 0 && (
          <ul className="liste">
            {modeles.map((m) => (
              <li key={m.id} className="ligne-avec-action">
                <button className="ligne" onClick={() => void creerSeance(m)}>
                  <span className="ligne-titre">▶ {m.nom}</span>
                  <span className="ligne-detail">
                    {m.exercices.map((e) => nomExercice.get(e.exerciceId) ?? '?').join(', ')}
                  </span>
                </button>
                <button
                  className="bouton-icone"
                  onClick={() => supprimer(m)}
                  aria-label={`Supprimer le modèle ${m.nom}`}
                >
                  🗑
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

// ─── Séance en cours ─────────────────────────────────────────────────
function SeanceEnCours({
  seance,
  onTerminee,
}: {
  seance: Seance;
  onTerminee: (message: string) => void;
}) {
  const chrono = useChrono();
  const toutesLesSeries = seance.exercices.flatMap((e) => e.series);
  const nonCochees = toutesLesSeries.filter((s) => !s.faite).length;

  async function terminer() {
    if (seance.exercices.length === 0) {
      if (window.confirm('La séance est vide. La supprimer ?')) await supprimerSeance(seance.id);
      return;
    }
    if (
      nonCochees > 0 &&
      !window.confirm(
        `${nonCochees} série(s) non cochée(s) ne compteront pas dans tes statistiques. Terminer quand même ?`,
      )
    ) {
      return;
    }
    await terminerSeance(seance.id);
    chrono.arreter();
    onTerminee('Séance enregistrée 💪');
    window.scrollTo(0, 0);
  }

  async function enregistrerModele() {
    const nom = window.prompt('Nom du modèle :', seance.nom ?? '');
    if (!nom?.trim()) return;
    await enregistrerCommeModele(seance, nom);
    window.alert(`Modèle « ${nom.trim()} » enregistré.`);
  }

  async function abandonner() {
    if (!window.confirm('Abandonner cette séance ? Elle sera supprimée.')) return;
    await supprimerSeance(seance.id);
    chrono.arreter();
  }

  return (
    <section>
      <h1>Séance en cours</h1>
      <p className="texte-discret sous-titre">{formaterDateLongue(seance.date)}</p>

      <EditeurSeance seance={seance} />

      <div className="actions-seance">
        <button className="bouton principal" onClick={() => void terminer()}>
          Terminer la séance
        </button>
        {nonCochees > 0 && (
          <button className="bouton secondaire" onClick={() => void toutCocher(seance.id)}>
            Tout cocher
          </button>
        )}
        {seance.exercices.length > 0 && (
          <button className="bouton secondaire" onClick={() => void enregistrerModele()}>
            Enregistrer comme modèle
          </button>
        )}
        <button className="bouton danger" onClick={() => void abandonner()}>
          Abandonner la séance
        </button>
      </div>
    </section>
  );
}
