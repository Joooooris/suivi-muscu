// Onglet "Progrès" : choisir un exercice et voir son évolution
// (charge max, 1RM estimé, volume, total de reps) + les records personnels.

import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import ChoixPuces from '../components/ChoixPuces';
import GraphiqueEvolution, { type Mesure } from '../components/GraphiqueEvolution';
import { db } from '../db/database';
import { trierParNom } from '../db/exercices';
import { formaterDateCourte } from '../lib/dates';
import { formaterNombre } from '../lib/nombres';
import { formaterCharge } from '../lib/series';
import { calculerRecords, pointsParSeance, type PointSeance } from '../lib/stats';
import type { Exercice } from '../types';

type Periode = '1m' | '3m' | '1a' | 'tout';

const PERIODES: { valeur: Periode; libelle: string; mois: number | null }[] = [
  { valeur: '1m', libelle: '1 mois', mois: 1 },
  { valeur: '3m', libelle: '3 mois', mois: 3 },
  { valeur: '1a', libelle: '1 an', mois: 12 },
  { valeur: 'tout', libelle: 'Tout', mois: null },
];

export default function ProgresPage() {
  const seances = useLiveQuery(() => db.seances.where('statut').equals('terminee').toArray(), []);
  const exercices = useLiveQuery(() => db.exercices.toArray(), []);
  const [parametres, setParametres] = useSearchParams();
  const [periode, setPeriode] = useState<Periode>('tout');
  const [mesure, setMesure] = useState<Mesure>('chargeMax');

  if (!seances || !exercices) return <p className="texte-discret">Chargement…</p>;

  // Exercices ayant au moins une série faite dans une séance terminée
  const faits = new Set(
    seances.flatMap((s) =>
      s.exercices.filter((e) => e.series.some((x) => x.faite)).map((e) => e.exerciceId),
    ),
  );
  const options = trierParNom(exercices.filter((e) => faits.has(e.id)));

  if (options.length === 0) {
    return (
      <section>
        <h1>Progrès</h1>
        <p className="texte-discret">
          Termine ta première séance : tes courbes de progression et tes records apparaîtront ici.
        </p>
      </section>
    );
  }

  // Exercice choisi : celui de l'adresse (?exercice=…), sinon le plus récemment travaillé
  const exercice =
    options.find((e) => e.id === parametres.get('exercice')) ?? exerciceLePlusRecent(seances, options);

  const tousLesPoints = pointsParSeance(seances, exercice);
  const records = calculerRecords(seances, exercice);

  // Filtre de période
  const moisPeriode = PERIODES.find((p) => p.valeur === periode)?.mois ?? null;
  let points = tousLesPoints;
  if (moisPeriode !== null) {
    const debut = new Date();
    debut.setMonth(debut.getMonth() - moisPeriode);
    points = tousLesPoints.filter((p) => p.temps >= debut.getTime());
  }

  const auPoidsDuCorps = exercice.materiel === 'poids_du_corps';
  const mesures: { valeur: Mesure; libelle: string }[] = [
    { valeur: 'chargeMax', libelle: auPoidsDuCorps ? 'Lest max' : 'Charge max' },
    { valeur: 'unRM', libelle: '1RM estimé' },
    { valeur: 'volume', libelle: 'Volume' },
    { valeur: 'totalReps', libelle: 'Total reps' },
  ];

  return (
    <section>
      <h1>Progrès</h1>

      <label className="champ">
        <span>Exercice</span>
        <select
          value={exercice.id}
          onChange={(e) => setParametres({ exercice: e.target.value }, { replace: true })}
        >
          {options.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nom}
            </option>
          ))}
        </select>
      </label>

      {/* ─── Records personnels (depuis le début) ─── */}
      <h2 className="titre-groupe titre-section">Records personnels</h2>
      <div className="tuiles">
        <Tuile
          libelle={auPoidsDuCorps ? 'Meilleur lest' : 'Meilleure charge'}
          valeur={
            records.meilleureCharge
              ? formaterCharge(records.meilleureCharge.charge, exercice.materiel)
              : '—'
          }
          detail={
            records.meilleureCharge &&
            `× ${records.meilleureCharge.reps} reps · ${formaterDateCourte(records.meilleureCharge.date)}`
          }
        />
        <Tuile
          libelle="Meilleur 1RM estimé"
          valeur={
            records.meilleur1RM?.valeur !== undefined
              ? `${formaterNombre(Math.round(records.meilleur1RM.valeur * 10) / 10)} kg`
              : '—'
          }
          detail={
            records.meilleur1RM
              ? `${formaterCharge(records.meilleur1RM.charge, exercice.materiel)} × ${records.meilleur1RM.reps} · ${formaterDateCourte(records.meilleur1RM.date)}`
              : 'Renseigne ton poids de corps dans tes séances'
          }
        />
        <Tuile
          libelle="Meilleure série"
          valeur={
            records.meilleureSerie
              ? `${formaterCharge(records.meilleureSerie.charge, exercice.materiel)} × ${records.meilleureSerie.reps}`
              : '—'
          }
          detail={
            records.meilleureSerie &&
            (records.meilleureSerie.valeur !== undefined
              ? `volume ${formaterNombre(records.meilleureSerie.valeur)} kg · `
              : '') + formaterDateCourte(records.meilleureSerie.date)
          }
        />
      </div>

      {/* ─── Évolution ─── */}
      <h2 className="titre-groupe titre-section">Évolution</h2>
      <div className="defilant">
        <ChoixPuces options={PERIODES} valeur={periode} onChange={setPeriode} />
      </div>
      {/* Les mesures passent à la ligne : les 4 restent visibles sur un petit écran */}
      <div className="choix-mesure">
        <ChoixPuces options={mesures} valeur={mesure} onChange={setMesure} />
      </div>

      <div className="carte">
        <p className="aide">{explication(mesure, auPoidsDuCorps)}</p>
        <GraphiqueEvolution points={points} mesure={mesure} materiel={exercice.materiel} />
        <Resume points={points} mesure={mesure} />
      </div>

      {/* Les mêmes valeurs en tableau (lisible sans le graphique) */}
      {points.length > 0 && (
        <details className="tableau-valeurs">
          <summary>Voir les valeurs ({points.length} séance{points.length > 1 ? 's' : ''})</summary>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>{auPoidsDuCorps ? 'Lest max' : 'Charge max'}</th>
                <th>1RM</th>
                <th>Volume</th>
                <th>Reps</th>
              </tr>
            </thead>
            <tbody>
              {[...points].reverse().map((p) => (
                <tr key={p.seanceId}>
                  <td>{formaterDateCourte(p.date)}</td>
                  <td>{formaterNombre(p.chargeMax)}</td>
                  <td>{p.unRM === null ? '—' : formaterNombre(Math.round(p.unRM))}</td>
                  <td>{p.volume === null ? '—' : formaterNombre(Math.round(p.volume))}</td>
                  <td>{p.totalReps}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </section>
  );
}

// ─── Petits composants et fonctions d'aide ───────────────────────────

function Tuile({ libelle, valeur, detail }: { libelle: string; valeur: string; detail?: string }) {
  return (
    <div className="tuile">
      <span className="tuile-libelle">{libelle}</span>
      <span className="tuile-valeur">{valeur}</span>
      {detail && <span className="tuile-detail">{detail}</span>}
    </div>
  );
}

/** Phrase sous le graphique : évolution entre la première et la dernière séance de la période */
function Resume({ points, mesure }: { points: PointSeance[]; mesure: Mesure }) {
  const valeurs = points.map((p) => p[mesure]).filter((v): v is number => v !== null);
  if (valeurs.length < 2) return null;
  const premiere = valeurs[0];
  const derniere = valeurs[valeurs.length - 1];
  const ecart = Math.round((derniere - premiere) * 10) / 10;
  const unite = mesure === 'totalReps' ? 'reps' : 'kg';
  const signe = ecart > 0 ? '+' : ecart < 0 ? '−' : '';
  const pourcentage =
    premiere > 0 ? ` (${signe}${Math.abs(Math.round((ecart / premiere) * 100))} %)` : '';
  return (
    <p className="resume-evolution">
      Sur la période : <strong>{`${signe}${formaterNombre(Math.abs(ecart))} ${unite}`}</strong>
      {pourcentage}
    </p>
  );
}

function explication(mesure: Mesure, auPoidsDuCorps: boolean): string {
  switch (mesure) {
    case 'chargeMax':
      return auPoidsDuCorps
        ? 'Le plus gros lest de chaque séance (0 = poids du corps, négatif = élastique).'
        : 'La plus grosse charge soulevée à chaque séance.';
    case 'unRM':
      return auPoidsDuCorps
        ? 'Charge max estimée pour 1 répétition : (poids de corps + lest) × (1 + reps / 30).'
        : 'Charge max estimée pour 1 répétition : charge × (1 + reps / 30).';
    case 'volume':
      return auPoidsDuCorps
        ? 'Total soulevé : Σ reps × (poids de corps + lest).'
        : 'Total soulevé dans la séance : Σ reps × charge.';
    case 'totalReps':
      return 'Nombre total de répétitions faites dans la séance.';
  }
}

/** L'exercice (parmi "options") de la séance la plus récente */
function exerciceLePlusRecent(
  seances: { date: string; creeLe: number; exercices: { exerciceId: string }[] }[],
  options: Exercice[],
): Exercice {
  const triees = [...seances].sort((a, b) => b.date.localeCompare(a.date) || b.creeLe - a.creeLe);
  for (const s of triees) {
    for (const e of s.exercices) {
      const trouve = options.find((o) => o.id === e.exerciceId);
      if (trouve) return trouve;
    }
  }
  return options[0];
}
