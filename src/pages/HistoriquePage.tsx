// Onglet "Historique" : les séances terminées, de la plus récente à la plus ancienne,
// regroupées par mois, avec un filtre par exercice.

import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useSearchParams } from 'react-router';
import { db } from '../db/database';
import { trierParNom } from '../db/exercices';
import { seanceEnCours } from '../db/seances';
import { formaterJour, formaterMois } from '../lib/dates';
import { resumeSeries } from '../lib/series';
import type { Exercice, Id, Seance } from '../types';

export default function HistoriquePage() {
  const seances = useLiveQuery(() => db.seances.where('statut').equals('terminee').toArray(), []);
  const exercices = useLiveQuery(() => db.exercices.toArray(), []);
  const enCours = useLiveQuery(async () => (await seanceEnCours()) ?? null, []);

  // Le filtre est gardé dans l'adresse (?exercice=…) : il est conservé
  // quand on ouvre une séance puis qu'on revient à la liste.
  const [parametres, setParametres] = useSearchParams();
  const filtre = parametres.get('exercice') ?? '';

  if (!seances || !exercices) return <p className="texte-discret">Chargement…</p>;

  const parId = new Map(exercices.map((e) => [e.id, e]));

  // Plus récente d'abord (même jour : la dernière créée d'abord)
  const triees = [...seances].sort(
    (a, b) => b.date.localeCompare(a.date) || b.creeLe - a.creeLe,
  );

  // Le filtre ne propose que les exercices présents dans l'historique
  const idsUtilises = new Set(triees.flatMap((s) => s.exercices.map((e) => e.exerciceId)));
  const optionsFiltre = trierParNom(exercices.filter((e) => idsUtilises.has(e.id)));

  const visibles = filtre
    ? triees.filter((s) => s.exercices.some((e) => e.exerciceId === filtre))
    : triees;

  // Regroupement par mois
  const mois: { cle: string; libelle: string; seances: Seance[] }[] = [];
  for (const s of visibles) {
    const cle = s.date.slice(0, 7); // "2026-12"
    let groupe = mois[mois.length - 1];
    if (!groupe || groupe.cle !== cle) {
      groupe = { cle, libelle: formaterMois(s.date), seances: [] };
      mois.push(groupe);
    }
    groupe.seances.push(s);
  }

  function changerFiltre(id: string) {
    setParametres(id ? { exercice: id } : {}, { replace: true });
  }

  return (
    <section>
      <h1>Historique</h1>

      {enCours && (
        <Link to="/seance" className="bandeau-succes bandeau-lien">
          Séance en cours : touche ici pour la reprendre →
        </Link>
      )}

      {triees.length === 0 ? (
        <p className="texte-discret">
          Aucune séance terminée pour l'instant. Tes séances apparaîtront ici dès que tu auras touché
          « Terminer la séance ».
        </p>
      ) : (
        <label className="champ">
          <span>Filtrer par exercice</span>
          <select value={filtre} onChange={(e) => changerFiltre(e.target.value)}>
            <option value="">Tous les exercices</option>
            {optionsFiltre.map((e) => (
              <option key={e.id} value={e.id}>
                {e.nom}
              </option>
            ))}
          </select>
        </label>
      )}

      {mois.map((m) => (
        <div key={m.cle} className="groupe">
          <h2 className="titre-groupe">
            {m.libelle} · {m.seances.length} séance{m.seances.length > 1 ? 's' : ''}
          </h2>
          <ul className="liste">
            {m.seances.map((s) => (
              <li key={s.id}>
                <Link className="ligne" to={`/historique/${s.id}`}>
                  <span className="ligne-titre">
                    <span className="date-ligne">{formaterJour(s.date)}</span>
                    {s.nom ?? 'Séance'}
                  </span>
                  <span className="ligne-detail">{resumeLigne(s, parId, filtre)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

/**
 * Texte sous chaque séance :
 * - sans filtre : la liste des exercices + le nombre de séries faites ;
 * - avec filtre : les séries faites pour l'exercice choisi (ex. "20 kg × 8, 8, 6").
 */
function resumeLigne(seance: Seance, parId: Map<Id, Exercice>, filtre: string): string {
  if (filtre) {
    const series = seance.exercices
      .filter((e) => e.exerciceId === filtre)
      .flatMap((e) => e.series)
      .filter((s) => s.faite);
    const materiel = parId.get(filtre)?.materiel ?? 'autre';
    return series.length > 0 ? resumeSeries(series, materiel) : 'Aucune série faite';
  }
  const noms = seance.exercices.map((e) => parId.get(e.exerciceId)?.nom ?? '?');
  const faites = seance.exercices.flatMap((e) => e.series).filter((s) => s.faite).length;
  return `${noms.join(', ')} · ${faites} série${faites > 1 ? 's' : ''}`;
}
