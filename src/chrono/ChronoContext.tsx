// =====================================================================
//  CHRONO DE REPOS
//  Le chrono est partagé par toute l'app (il continue quand on change d'onglet).
//
//  Principe : on enregistre l'HEURE DE FIN du repos, pas un compteur qui descend.
//  Le temps restant = heure de fin − heure actuelle. Ainsi, même si le téléphone
//  met l'app en pause (arrière-plan, écran verrouillé), le temps reste juste.
// =====================================================================

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useReglages } from '../db/reglages';
import { jouerBip, preparerSon, vibrer } from '../lib/appareil';
import type { EtatChrono } from '../types';

const CLE_STOCKAGE = 'chrono';
/** Après la fin, la barre "Repos terminé" reste affichée 30 s puis disparaît */
const GARDER_APRES_FIN_MS = 30_000;

interface ApiChrono {
  etat: EtatChrono | null; // null = pas de chrono
  restantSec: number;
  termine: boolean;
  demarrer: (dureeSec: number, nomExercice?: string) => void;
  ajuster: (deltaSec: number) => void; // +15 / −15
  arreter: () => void;
}

const ContexteChrono = createContext<ApiChrono | null>(null);

/** Relit le chrono enregistré (s'il n'est pas trop ancien), pour survivre à un rechargement */
function lireEtatEnregistre(): EtatChrono | null {
  try {
    const etat = JSON.parse(localStorage.getItem(CLE_STOCKAGE) ?? 'null') as EtatChrono | null;
    if (etat && Date.now() - etat.finA < GARDER_APRES_FIN_MS) return etat;
  } catch {
    // Donnée illisible : on l'ignore.
  }
  return null;
}

export function ChronoProvider({ children }: { children: ReactNode }) {
  const reglages = useReglages();
  const [etat, setEtat] = useState<EtatChrono | null>(lireEtatEnregistre);
  const [maintenant, setMaintenant] = useState(Date.now());
  // Heure de fin déjà signalée (bip/vibration), pour ne sonner qu'une fois.
  // Un chrono déjà fini au chargement de l'app ne resonne pas.
  const finDejaSignalee = useRef<number | null>(
    etat && etat.finA <= Date.now() ? etat.finA : null,
  );

  // Enregistre le chrono à chaque changement
  useEffect(() => {
    if (etat) localStorage.setItem(CLE_STOCKAGE, JSON.stringify(etat));
    else localStorage.removeItem(CLE_STOCKAGE);
  }, [etat]);

  // Rafraîchit l'affichage 4 fois par seconde, et dès qu'on revient dans l'app
  useEffect(() => {
    if (!etat) return;
    const rafraichir = () => setMaintenant(Date.now());
    const minuterie = setInterval(rafraichir, 250);
    document.addEventListener('visibilitychange', rafraichir);
    return () => {
      clearInterval(minuterie);
      document.removeEventListener('visibilitychange', rafraichir);
    };
  }, [etat]);

  const restantMs = etat ? etat.finA - maintenant : 0;
  const termine = etat !== null && restantMs <= 0;

  // Fin du repos : bip + vibration (une seule fois)
  useEffect(() => {
    if (!etat || !termine || finDejaSignalee.current === etat.finA) return;
    finDejaSignalee.current = etat.finA;
    if (reglages.son) jouerBip(reglages.sonMemeEnSilencieux);
    if (reglages.vibration) vibrer();
  }, [etat, termine, reglages.son, reglages.sonMemeEnSilencieux, reglages.vibration]);

  // Masque la barre un moment après la fin
  useEffect(() => {
    if (etat && restantMs < -GARDER_APRES_FIN_MS) setEtat(null);
  }, [etat, restantMs]);

  function demarrer(dureeSec: number, nomExercice?: string) {
    preparerSon(); // appelé pendant un toucher : autorise le bip de fin sur iPhone
    const debut = Date.now();
    setMaintenant(debut);
    setEtat({ finA: debut + dureeSec * 1000, dureeSec, nomExercice });
  }

  function ajuster(deltaSec: number) {
    preparerSon();
    const instant = Date.now();
    setMaintenant(instant);
    setEtat((e) => {
      if (!e) return e;
      // Repos déjà terminé : "+15 s" relance un petit repos de 15 s
      if (e.finA <= instant) {
        return deltaSec > 0 ? { ...e, finA: instant + deltaSec * 1000, dureeSec: deltaSec } : e;
      }
      return {
        ...e,
        finA: Math.max(instant, e.finA + deltaSec * 1000),
        dureeSec: Math.max(1, e.dureeSec + deltaSec),
      };
    });
  }

  function arreter() {
    setEtat(null);
  }

  const api: ApiChrono = {
    etat,
    restantSec: Math.max(0, Math.ceil(restantMs / 1000)),
    termine,
    demarrer,
    ajuster,
    arreter,
  };
  return <ContexteChrono.Provider value={api}>{children}</ContexteChrono.Provider>;
}

/** Accès au chrono depuis n'importe quel composant */
export function useChrono(): ApiChrono {
  const api = useContext(ContexteChrono);
  if (!api) throw new Error('useChrono doit être utilisé à l’intérieur de <ChronoProvider>');
  return api;
}
