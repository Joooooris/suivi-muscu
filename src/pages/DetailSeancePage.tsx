// Détail d'une séance passée : exercices, séries, charges, reps, notes.
// Boutons : Modifier / Refaire cette séance / Supprimer.

import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { db } from '../db/database';
import { dupliquerSeance, supprimerSeance } from '../db/seances';
import { formaterDateLongue } from '../lib/dates';
import { formaterNombre } from '../lib/nombres';
import { formaterCharge } from '../lib/series';

export default function DetailSeancePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // undefined = chargement ; null = séance introuvable (ex. supprimée)
  const seance = useLiveQuery(async () => (id ? await db.seances.get(id) : undefined) ?? null, [id]);
  const exercices = useLiveQuery(() => db.exercices.toArray(), []);

  /** Revient à la page précédente (l'historique, avec son filtre) */
  function retour() {
    if (location.key !== 'default') navigate(-1);
    else navigate('/historique');
  }

  if (seance === undefined || !exercices) return <p className="texte-discret">Chargement…</p>;
  if (seance === null) {
    return (
      <section>
        <p className="texte-discret">Cette séance n'existe plus.</p>
        <Link to="/historique" className="lien-retour">
          ← Historique
        </Link>
      </section>
    );
  }

  const parId = new Map(exercices.map((e) => [e.id, e]));

  async function dupliquer() {
    if (!seance) return;
    const nouvelle = await dupliquerSeance(seance);
    if (nouvelle === null) {
      window.alert(
        'Une séance est déjà en cours. Termine-la ou abandonne-la avant de refaire celle-ci.',
      );
      return;
    }
    navigate('/seance');
  }

  async function supprimer() {
    if (!seance) return;
    const quand = formaterDateLongue(seance.date);
    if (!window.confirm(`Supprimer la séance du ${quand} ? C'est définitif.`)) return;
    await supprimerSeance(seance.id);
    retour();
  }

  return (
    <section>
      <button className="lien-retour" onClick={retour}>
        ← Historique
      </button>
      <h1>{seance.nom ?? 'Séance'}</h1>
      <p className="texte-discret sous-titre">
        {formaterDateLongue(seance.date)}
        {seance.poidsDeCorpsKg !== undefined &&
          ` · poids de corps ${formaterNombre(seance.poidsDeCorpsKg)} kg`}
      </p>

      {seance.note && <p className="note">📝 {seance.note}</p>}

      {seance.exercices.length === 0 && <p className="texte-discret">Aucun exercice.</p>}

      {seance.exercices.map((bloc) => {
        const exercice = parId.get(bloc.exerciceId);
        const materiel = exercice?.materiel ?? 'autre';
        return (
          <article key={bloc.id} className="carte">
            <h2 className="titre-avec-lien">
              {exercice?.nom ?? 'Exercice inconnu'}
              {exercice && (
                <Link to={`/progres?exercice=${exercice.id}`} className="lien-progres">
                  📈 Progrès
                </Link>
              )}
            </h2>
            <ol className="detail-series">
              {bloc.series.map((s, i) => (
                <li key={s.id} className={s.faite ? '' : 'non-faite'}>
                  <span className="serie-numero">{i + 1}</span>
                  <span>
                    <strong>{s.reps}</strong> reps
                  </span>
                  <span>{formaterCharge(s.charge, materiel)}</span>
                  <span className="detail-statut">{s.faite ? '✓' : 'non faite'}</span>
                </li>
              ))}
            </ol>
            {bloc.note && <p className="note">📝 {bloc.note}</p>}
          </article>
        );
      })}

      <div className="actions-seance">
        <button
          className="bouton principal"
          onClick={() => navigate(`/historique/${seance.id}/modifier`)}
        >
          Modifier
        </button>
        <button className="bouton secondaire" onClick={() => void dupliquer()}>
          Refaire cette séance aujourd'hui
        </button>
        <button className="bouton danger" onClick={() => void supprimer()}>
          Supprimer la séance
        </button>
      </div>
    </section>
  );
}
