// Barre du chrono, fixée en bas de l'écran (au-dessus des onglets) pendant le repos.

import { useReglages } from '../db/reglages';
import { lancerMinuteurIphone } from '../lib/appareil';
import { formaterDuree, formaterMinSec, PRESETS_REPOS } from '../lib/libelles';
import { useChrono } from './ChronoContext';

export default function BarreChrono() {
  const { etat, restantSec, termine, demarrer, ajuster, arreter } = useChrono();
  const reglages = useReglages();

  if (!etat) return null; // pas de repos en cours : pas de barre

  // Part du repos déjà écoulée (0 → 1), pour la barre de progression
  const progression = termine ? 1 : 1 - restantSec / etat.dureeSec;

  return (
    <div className={termine ? 'barre-chrono termine' : 'barre-chrono'} role="timer">
      <div className="chrono-progression" style={{ width: `${progression * 100}%` }} />

      <div className="chrono-ligne">
        <button className="bouton-chrono" onClick={() => ajuster(-15)}>
          −15 s
        </button>
        <div className="chrono-temps">
          <span className="chrono-chiffres">{termine ? 'Go !' : formaterMinSec(restantSec)}</span>
          <span className="chrono-legende">
            {termine ? 'Repos terminé' : (etat.nomExercice ?? 'Repos')}
          </span>
        </div>
        <button className="bouton-chrono" onClick={() => ajuster(15)}>
          +15 s
        </button>
        <button className="bouton-chrono fermer" onClick={arreter} aria-label="Arrêter le chrono">
          ✕
        </button>
      </div>

      {/* Durées rapides : relancent le repos avec cette durée */}
      <div className="chrono-presets">
        {PRESETS_REPOS.map((s) => (
          <button key={s} className="puce petite" onClick={() => demarrer(s, etat.nomExercice)}>
            {formaterDuree(s)}
          </button>
        ))}
        {reglages.minuteurIphone && (
          <button
            className="puce petite"
            onClick={() =>
              lancerMinuteurIphone(termine ? etat.dureeSec : restantSec, reglages.nomRaccourci)
            }
          >
            📱 iPhone
          </button>
        )}
      </div>
    </div>
  );
}
