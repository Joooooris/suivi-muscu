// Modifier une séance passée (depuis l'historique).
// Les changements sont enregistrés au fur et à mesure : "Terminé" ramène simplement au détail.

import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { db } from '../db/database';
import { toutCocher } from '../db/seances';
import EditeurSeance from '../seance/EditeurSeance';

export default function ModifierSeancePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const seance = useLiveQuery(async () => (id ? await db.seances.get(id) : undefined) ?? null, [id]);

  function retour() {
    if (location.key !== 'default') navigate(-1);
    else navigate(`/historique/${id}`);
  }

  if (seance === undefined) return <p className="texte-discret">Chargement…</p>;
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

  const nonCochees = seance.exercices.flatMap((e) => e.series).filter((s) => !s.faite).length;

  return (
    <section>
      <button className="lien-retour" onClick={retour}>
        ← Retour
      </button>
      <h1>Modifier la séance</h1>
      <p className="aide sous-titre">Les modifications sont enregistrées automatiquement.</p>

      <EditeurSeance seance={seance} historique />

      <div className="actions-seance">
        <button className="bouton principal" onClick={retour}>
          Terminé
        </button>
        {nonCochees > 0 && (
          <button className="bouton secondaire" onClick={() => void toutCocher(seance.id)}>
            Tout cocher ({nonCochees} série{nonCochees > 1 ? 's' : ''} non cochée
            {nonCochees > 1 ? 's' : ''})
          </button>
        )}
      </div>
    </section>
  );
}
