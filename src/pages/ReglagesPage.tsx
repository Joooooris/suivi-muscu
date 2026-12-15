// Onglet "Réglages" : sauvegarde des données et réglages du chrono de repos.

import ChampTexte from '../components/ChampTexte';
import Interrupteur from '../components/Interrupteur';
import SectionSauvegarde from '../components/SectionSauvegarde';
import { modifierReglages, useReglages } from '../db/reglages';
import { jouerBip, lancerMinuteurIphone, preparerSon, vibrer } from '../lib/appareil';

export default function ReglagesPage() {
  const r = useReglages();

  function testerSignal() {
    preparerSon();
    if (r.son) jouerBip(r.sonMemeEnSilencieux);
    if (r.vibration) vibrer();
  }

  return (
    <section>
      <h1>Réglages</h1>

      <SectionSauvegarde />

      <h2 className="titre-groupe titre-section">Chrono de repos</h2>
      <div className="liste">
        <Interrupteur
          libelle="Lancer le repos en cochant une série"
          valeur={r.chronoAuto}
          onChange={(v) => void modifierReglages({ chronoAuto: v })}
        />
        <Interrupteur
          libelle="Son à la fin du repos"
          detail="Seulement si l'app est ouverte à l'écran"
          valeur={r.son}
          onChange={(v) => void modifierReglages({ son: v })}
        />
        {r.son && (
          <Interrupteur
            libelle="Sonner même en mode silencieux"
            detail="Ta musique peut se mettre en pause au moment du bip"
            valeur={r.sonMemeEnSilencieux}
            onChange={(v) => void modifierReglages({ sonMemeEnSilencieux: v })}
          />
        )}
        <Interrupteur
          libelle="Vibration à la fin du repos"
          detail="Android seulement : l'iPhone ne le permet pas aux apps web"
          valeur={r.vibration}
          onChange={(v) => void modifierReglages({ vibration: v })}
        />
        <Interrupteur
          libelle="Bouton « 📱 iPhone »"
          detail="Lance aussi le minuteur de l'iPhone, qui sonne même écran verrouillé"
          valeur={r.minuteurIphone}
          onChange={(v) => void modifierReglages({ minuteurIphone: v })}
        />
      </div>

      <button className="bouton secondaire" style={{ marginTop: 12 }} onClick={testerSignal}>
        Tester le signal de fin
      </button>

      {r.minuteurIphone && (
        <div className="carte">
          <label className="champ">
            <span>Nom du raccourci Apple</span>
            <ChampTexte
              valeur={r.nomRaccourci}
              onChange={(t) => void modifierReglages({ nomRaccourci: t })}
            />
          </label>
          <p className="aide">
            À créer une seule fois dans l'app <strong>Raccourcis</strong> de l'iPhone :
          </p>
          <ol className="aide etapes">
            <li>Touche « + » pour créer un raccourci.</li>
            <li>
              Ajoute l'action <strong>Démarrer le minuteur</strong> (app Horloge).
            </li>
            <li>
              Touche la durée, choisis la variable <strong>Entrée du raccourci</strong>, puis
              l'unité <strong>secondes</strong>.
            </li>
            <li>
              Nomme le raccourci exactement <strong>{r.nomRaccourci}</strong>.
            </li>
          </ol>
          <button
            className="bouton secondaire"
            onClick={() => lancerMinuteurIphone(10, r.nomRaccourci)}
          >
            Tester (minuteur de 10 s)
          </button>
        </div>
      )}
    </section>
  );
}
