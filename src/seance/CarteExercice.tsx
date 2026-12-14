// Carte d'un exercice dans une séance : réglages communes, liste des séries, note.

import { useLiveQuery } from 'dexie-react-hooks';
import { useChrono } from '../chrono/ChronoContext';
import ChampNombre from '../components/ChampNombre';
import ChampTexte from '../components/ChampTexte';
import Compteur from '../components/Compteur';
import { useReglages } from '../db/reglages';
import { dernieresSeries, modifierSeance } from '../db/seances';
import { formaterDateCourte } from '../lib/dates';
import { nouvelId } from '../lib/id';
import { formaterDuree } from '../lib/libelles';
import { arrondir, pasDeCharge } from '../lib/nombres';
import { resumeSeries } from '../lib/series';
import type { Exercice, ExerciceDeSeance, Id, Serie } from '../types';

// Limites des réglages
const MIN_SERIES = 1;
const MAX_SERIES = 20;
const MIN_REPOS = 15; // secondes
const MAX_REPOS = 600; // 10 minutes

/** Garde une valeur entre min et max (et l'arrondit à 2 décimales) */
function borner(valeur: number, min: number, max: number): number {
  return arrondir(Math.min(max, Math.max(min, valeur)));
}

interface Props {
  seanceId: Id;
  bloc: ExerciceDeSeance; // l'exercice tel qu'il est dans la séance
  exercice: Exercice | undefined; // sa fiche dans la bibliothèque
  position: number; // 0 = premier
  total: number; // nombre d'exercices de la séance
  historique: boolean; // séance passée : pas de chrono ni de « dernière fois »
}

export default function CarteExercice({
  seanceId,
  bloc,
  exercice,
  position,
  total,
  historique,
}: Props) {
  const chrono = useChrono();
  const reglages = useReglages();
  const derniereFois = useLiveQuery(
    () => (historique ? undefined : dernieresSeries(bloc.exerciceId, seanceId)),
    [bloc.exerciceId, seanceId, historique],
  );

  const nom = exercice?.nom ?? 'Exercice inconnu';
  const materiel = exercice?.materiel ?? 'autre';
  const auPoidsDuCorps = materiel === 'poids_du_corps';
  // Au poids du corps, le lest peut être négatif (assistance avec élastique)
  const minCharge = auPoidsDuCorps ? -200 : 0;

  // Valeurs "communes" affichées en haut : celles de la première série pas encore faite
  // (ou de la dernière série si tout est fait).
  const reference: Serie | undefined =
    bloc.series.find((s) => !s.faite) ?? bloc.series[bloc.series.length - 1];

  // ─── Modifications ─────────────────────────────────────────────────
  function modifierBloc(changer: (b: ExerciceDeSeance) => void) {
    void modifierSeance(seanceId, (s) => {
      const b = s.exercices.find((e) => e.id === bloc.id);
      if (b) changer(b);
    });
  }

  // Les fonctions "ajuster…" reçoivent un changement (+1, −2,5…) et l'appliquent
  // à la valeur enregistrée : plusieurs appuis rapides s'additionnent correctement.

  /** Ajoute (copie de la dernière série) ou retire des séries à la fin */
  function ajusterNombreDeSeries(changement: number) {
    modifierBloc((b) => {
      const nombre = borner(b.series.length + changement, MIN_SERIES, MAX_SERIES);
      while (b.series.length < nombre) {
        const derniere = b.series[b.series.length - 1];
        b.series.push({
          id: nouvelId(),
          reps: derniere?.reps ?? 10,
          charge: derniere?.charge ?? 0,
          faite: false,
        });
      }
      while (b.series.length > nombre) b.series.pop();
    });
  }

  /** Change reps ou charge de toutes les séries pas encore faites */
  function ajusterATout(champ: 'reps' | 'charge', changement: number, min: number) {
    modifierBloc((b) => {
      const ref = b.series.find((s) => !s.faite);
      if (!ref) return;
      const valeur = borner(ref[champ] + changement, min, Infinity);
      b.series.forEach((s) => {
        if (!s.faite) s[champ] = valeur;
      });
    });
  }

  function ajusterRepos(changement: number) {
    modifierBloc((b) => {
      b.reposSec = borner(b.reposSec + changement, MIN_REPOS, MAX_REPOS);
    });
  }

  /** Modifie une seule série */
  function modifierSerie(serieId: Id, champ: 'reps' | 'charge', valeur: number) {
    modifierBloc((b) => {
      const serie = b.series.find((s) => s.id === serieId);
      if (serie) serie[champ] = valeur;
    });
  }

  /** Coche / décoche une série. En la cochant, on lance le repos (si activé). */
  function basculerSerie(serie: Serie) {
    const devientFaite = !serie.faite;
    modifierBloc((b) => {
      const s = b.series.find((x) => x.id === serie.id);
      if (s) s.faite = devientFaite;
    });
    if (devientFaite && reglages.chronoAuto && !historique) chrono.demarrer(bloc.reposSec, nom);
  }

  function deplacer(sens: -1 | 1) {
    void modifierSeance(seanceId, (s) => {
      const i = s.exercices.findIndex((e) => e.id === bloc.id);
      const j = i + sens;
      if (i < 0 || j < 0 || j >= s.exercices.length) return;
      [s.exercices[i], s.exercices[j]] = [s.exercices[j], s.exercices[i]];
    });
  }

  function retirer() {
    if (!window.confirm(`Retirer « ${nom} » de la séance ?`)) return;
    void modifierSeance(seanceId, (s) => {
      s.exercices = s.exercices.filter((e) => e.id !== bloc.id);
    });
  }

  const toutFait = bloc.series.length > 0 && bloc.series.every((s) => s.faite);

  // ─── Affichage ─────────────────────────────────────────────────────
  return (
    <article className={toutFait ? 'carte carte-exercice terminee' : 'carte carte-exercice'}>
      <header className="carte-entete">
        <div>
          <h2>
            {toutFait && '✅ '}
            {nom}
          </h2>
          {derniereFois && (
            <p className="ligne-detail">
              Dernière fois ({formaterDateCourte(derniereFois.date)}) :{' '}
              {resumeSeries(derniereFois.series, materiel)}
            </p>
          )}
        </div>
        <div className="carte-actions">
          <button
            className="bouton-icone"
            onClick={() => deplacer(-1)}
            disabled={position === 0}
            aria-label="Monter"
          >
            ↑
          </button>
          <button
            className="bouton-icone"
            onClick={() => deplacer(1)}
            disabled={position === total - 1}
            aria-label="Descendre"
          >
            ↓
          </button>
          <button className="bouton-icone" onClick={retirer} aria-label="Retirer de la séance">
            ✕
          </button>
        </div>
      </header>

      {/* Réglages communs à toutes les séries non faites */}
      {reference && (
        <div className="grille-compteurs">
          <Compteur
            libelle="Séries"
            valeur={bloc.series.length}
            pas={1}
            min={MIN_SERIES}
            max={MAX_SERIES}
            onAjuster={ajusterNombreDeSeries}
          />
          <Compteur
            libelle="Reps"
            valeur={reference.reps}
            pas={1}
            min={0}
            onAjuster={(c) => ajusterATout('reps', c, 0)}
          />
          <Compteur
            libelle={auPoidsDuCorps ? 'Lest (kg)' : 'Charge (kg)'}
            valeur={reference.charge}
            pas={pasDeCharge(materiel)}
            min={minCharge}
            onAjuster={(c) => ajusterATout('charge', c, minCharge)}
          />
          <Compteur
            libelle="Repos"
            valeur={bloc.reposSec}
            pas={15}
            min={MIN_REPOS}
            max={MAX_REPOS}
            affichage={formaterDuree(bloc.reposSec)}
            onAjuster={ajusterRepos}
          />
        </div>
      )}

      {/* Une ligne par série, modifiable séparément */}
      <div className="series">
        <div className="serie entete">
          <span>Série</span>
          <span>Reps</span>
          <span>{auPoidsDuCorps ? 'Lest' : 'kg'}</span>
          <span>Fait</span>
        </div>
        {bloc.series.map((s, i) => (
          <div key={s.id} className={s.faite ? 'serie faite' : 'serie'}>
            <span className="serie-numero">{i + 1}</span>
            <ChampNombre
              libelle={`Reps de la série ${i + 1}`}
              valeur={s.reps}
              onChange={(v) => modifierSerie(s.id, 'reps', Math.round(v ?? 0))}
            />
            <ChampNombre
              libelle={`Charge de la série ${i + 1}`}
              valeur={s.charge}
              negatifPermis={auPoidsDuCorps}
              onChange={(v) => modifierSerie(s.id, 'charge', v ?? 0)}
            />
            <button
              className={s.faite ? 'coche faite' : 'coche'}
              onClick={() => basculerSerie(s)}
              aria-pressed={s.faite}
              aria-label={`Série ${i + 1} faite`}
            >
              ✓
            </button>
          </div>
        ))}
      </div>

      {!historique && (
        <button
          className="bouton secondaire"
          onClick={() => chrono.demarrer(bloc.reposSec, nom)}
        >
          ⏱ Lancer le repos ({formaterDuree(bloc.reposSec)})
        </button>
      )}

      <ChampTexte
        multiligne
        libelle={`Note sur ${nom}`}
        placeholder="Note sur l'exercice (sensations, réglage machine…)"
        valeur={bloc.note ?? ''}
        onChange={(t) => modifierBloc((b) => (b.note = t || undefined))}
      />
    </article>
  );
}
