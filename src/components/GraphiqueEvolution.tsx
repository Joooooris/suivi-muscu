// Courbe d'évolution d'une mesure dans le temps (bibliothèque Recharts).
// Une seule courbe, donc pas de légende. Toucher un point affiche sa valeur.

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formaterDateLongue } from '../lib/dates';
import { formaterNombre } from '../lib/nombres';
import { formaterCharge } from '../lib/series';
import type { PointSeance } from '../lib/stats';
import type { Materiel } from '../types';

export type Mesure = 'chargeMax' | 'unRM' | 'volume' | 'totalReps';

const UN_JOUR = 24 * 60 * 60 * 1000;

interface Props {
  points: PointSeance[];
  mesure: Mesure;
  materiel: Materiel;
}

/** Texte d'une valeur selon la mesure (ex. "62,5 kg", "PDC +5 kg", "24 reps") */
function formaterValeur(valeur: number, mesure: Mesure, materiel: Materiel): string {
  if (mesure === 'totalReps') return `${valeur} reps`;
  if (mesure === 'chargeMax') return formaterCharge(valeur, materiel);
  return `${formaterNombre(Math.round(valeur * 10) / 10)} kg`;
}

/** Arrondit un écart à un pas "rond" : 1, 2, 2,5, 5, 10, 20, 25, 50… */
function pasRond(brut: number): number {
  const puissance = 10 ** Math.floor(Math.log10(brut));
  for (const m of [1, 2, 2.5, 5]) if (m * puissance >= brut) return m * puissance;
  return 10 * puissance;
}

/**
 * Graduations de l'axe vertical, à des valeurs rondes (ex. 95, 100, 105)
 * avec un peu de marge au-dessus et au-dessous des points.
 */
function graduations(valeurs: number[], entiers: boolean): number[] {
  const min = Math.min(...valeurs);
  const max = Math.max(...valeurs);
  const ecart = max - min || Math.abs(max) * 0.1 || 1;
  let pas = pasRond(ecart / 4);
  if (entiers) pas = Math.max(1, Math.round(pas));
  let bas = Math.floor((min - ecart * 0.1) / pas) * pas;
  if (min >= 0) bas = Math.max(0, bas); // pas de graduation négative si toutes les valeurs sont positives
  const haut = Math.ceil((max + ecart * 0.1) / pas) * pas;
  const liste: number[] = [];
  for (let v = bas; v <= haut + pas / 2; v += pas) liste.push(Math.round(v * 100) / 100);
  return liste;
}

/** Date courte pour l'axe horizontal : "14 déc." */
function dateAxe(temps: number): string {
  return new Date(temps).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

export default function GraphiqueEvolution({ points, mesure, materiel }: Props) {
  const avecValeur = points.filter((p) => p[mesure] !== null);

  if (points.length === 0) {
    return <p className="graphique-vide">Aucune séance sur cette période.</p>;
  }
  if (avecValeur.length === 0) {
    return (
      <p className="graphique-vide">
        Pas de valeur à afficher : renseigne ton poids de corps dans tes séances pour calculer cette
        mesure.
      </p>
    );
  }

  // Axe du temps : avec un seul point, on élargit d'une semaine de chaque côté
  const premier = points[0].temps;
  const dernier = points[points.length - 1].temps;
  const domaine: [number, number] =
    premier === dernier ? [premier - 7 * UN_JOUR, dernier + 7 * UN_JOUR] : [premier, dernier];

  const ticks = graduations(
    avecValeur.map((p) => p[mesure] as number),
    mesure === 'totalReps',
  );

  return (
    <div className="graphique" role="img" aria-label="Courbe d'évolution">
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={points} margin={{ top: 12, right: 12, bottom: 0, left: 0 }}>
          {/* Grille discrète : seulement des lignes horizontales */}
          <CartesianGrid vertical={false} stroke="var(--bordure)" />
          <XAxis
            dataKey="temps"
            type="number"
            scale="time"
            domain={domaine}
            tickFormatter={dateAxe}
            tick={{ fill: 'var(--texte-discret)', fontSize: 12 }}
            axisLine={{ stroke: 'var(--bordure)' }}
            tickLine={false}
            minTickGap={24}
          />
          <YAxis
            width={44}
            domain={[ticks[0], ticks[ticks.length - 1]]}
            ticks={ticks}
            interval={0}
            tickFormatter={(v: number) => formaterNombre(v)}
            tick={{ fill: 'var(--texte-discret)', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          {/* Info-bulle au toucher : date + valeur */}
          <Tooltip
            cursor={{ stroke: 'var(--texte-discret)', strokeDasharray: '4 4' }}
            content={({ active, payload }) => {
              const point = payload?.[0]?.payload as PointSeance | undefined;
              const valeur = point?.[mesure];
              if (!active || !point || valeur === null || valeur === undefined) return null;
              return (
                <div className="info-bulle">
                  <span className="info-bulle-date">{formaterDateLongue(point.date)}</span>
                  <strong>{formaterValeur(valeur, mesure, materiel)}</strong>
                </div>
              );
            }}
          />
          <Line
            type="monotone"
            dataKey={mesure}
            stroke="var(--accent)"
            strokeWidth={2}
            dot={{ r: 4, fill: 'var(--accent)', stroke: 'var(--surface)', strokeWidth: 2 }}
            activeDot={{ r: 7, fill: 'var(--accent)', stroke: 'var(--surface)', strokeWidth: 2 }}
            connectNulls={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
