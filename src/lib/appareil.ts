// Fonctions liées au téléphone : son, vibration, écran allumé, minuteur de l'iPhone.

import { useEffect } from 'react';

// ─── Son ─────────────────────────────────────────────────────────────
let contexteAudio: AudioContext | null = null;
let minuterieRetourSession: ReturnType<typeof setTimeout> | undefined;

/** Durée totale des bips, en secondes */
const DUREE_BIPS_SEC = 1.6;

/**
 * Type de "session audio" de la page (Safari, iOS 16.4+) :
 * - "transient" : sons discrets qui se mélangent à la musique, MAIS coupés par le mode silencieux ;
 * - "playback" : son joué même en mode silencieux, mais il peut mettre la musique en pause.
 */
function choisirSessionAudio(type: 'transient' | 'playback'): void {
  const nav = navigator as Navigator & { audioSession?: { type: string } };
  if (nav.audioSession) nav.audioSession.type = type;
}

/**
 * Prépare le son. À appeler pendant un toucher de l'utilisateur (ex. cocher une série) :
 * l'iPhone n'autorise une page à faire du bruit qu'après une action de l'utilisateur.
 * Entre deux bips, la session reste "transient" pour ne pas gêner la musique.
 */
export function preparerSon(): void {
  try {
    if (!minuterieRetourSession) choisirSessionAudio('transient');
    if (!contexteAudio) contexteAudio = new AudioContext();
    // "suspended" ou "interrupted" (après un appel, l'écran verrouillé…) : on relance
    if (contexteAudio.state !== 'running') void contexteAudio.resume();
  } catch {
    // Son indisponible sur ce navigateur : on continue sans.
  }
}

/**
 * Relance le son à chaque toucher sur l'écran. Utile après un appel ou un
 * verrouillage : l'iPhone coupe alors le son de la page jusqu'au prochain toucher.
 */
export function relancerSonAuToucher(): void {
  document.addEventListener(
    'pointerdown',
    () => {
      if (contexteAudio && contexteAudio.state !== 'running') void contexteAudio.resume();
    },
    { passive: true },
  );
}

/**
 * Joue deux séries de trois bips (son généré, aucun fichier audio nécessaire).
 * memeEnSilencieux : passe le temps du bip en session "playback" pour sonner
 * même en mode silencieux, puis revient en "transient" juste après.
 */
export function jouerBip(memeEnSilencieux = false): void {
  const ctx = contexteAudio;
  if (!ctx) return;

  if (memeEnSilencieux) {
    choisirSessionAudio('playback');
    clearTimeout(minuterieRetourSession);
    minuterieRetourSession = setTimeout(() => {
      minuterieRetourSession = undefined;
      choisirSessionAudio('transient'); // la musique peut reprendre
    }, (DUREE_BIPS_SEC + 0.5) * 1000);
  }

  // Si le son était en pause, on attend qu'il reparte avant de programmer les bips
  // (sinon ils seraient programmés "dans le passé" et ne sonneraient pas).
  const programmer = () => {
    const depart = ctx.currentTime + 0.05;
    for (let i = 0; i < 6; i++) {
      // 3 bips, une petite pause, puis 3 bips
      const debut = depart + i * 0.22 + (i >= 3 ? 0.3 : 0);
      const oscillateur = ctx.createOscillator();
      const volume = ctx.createGain();
      oscillateur.type = 'sine';
      oscillateur.frequency.value = 880; // note La aiguë
      // Montée puis descente rapide du volume : un "bip" propre, sans clic
      volume.gain.setValueAtTime(0.0001, debut);
      volume.gain.exponentialRampToValueAtTime(0.9, debut + 0.02);
      volume.gain.exponentialRampToValueAtTime(0.0001, debut + 0.16);
      oscillateur.connect(volume).connect(ctx.destination);
      oscillateur.start(debut);
      oscillateur.stop(debut + 0.18);
    }
  };

  if (ctx.state === 'running') programmer();
  else ctx.resume().then(programmer, () => undefined);
}

// ─── Vibration ───────────────────────────────────────────────────────
/** Fait vibrer le téléphone. Fonctionne sur Android ; l'iPhone ne le permet pas aux pages web. */
export function vibrer(): void {
  if ('vibrate' in navigator) navigator.vibrate([300, 150, 300]);
}

// ─── Écran toujours allumé (Wake Lock API) ───────────────────────────
/**
 * Tant que "actif" vaut true, empêche l'écran de se mettre en veille.
 * Le système relâche ce verrou quand l'app passe en arrière-plan :
 * on le redemande donc à chaque retour dans l'app.
 */
export function useEcranAllume(actif: boolean): void {
  useEffect(() => {
    if (!actif || !('wakeLock' in navigator)) return;

    let verrou: WakeLockSentinel | null = null;
    let termine = false;

    async function demander() {
      try {
        verrou = await navigator.wakeLock.request('screen');
        if (termine) void verrou.release();
      } catch {
        // Refusé (batterie faible, etc.) : l'écran pourra s'éteindre normalement.
      }
    }

    function auRetourDansLApp() {
      if (document.visibilityState === 'visible') void demander();
    }

    void demander();
    document.addEventListener('visibilitychange', auRetourDansLApp);
    return () => {
      termine = true;
      document.removeEventListener('visibilitychange', auRetourDansLApp);
      void verrou?.release();
    };
  }, [actif]);
}

// ─── Stockage persistant ─────────────────────────────────────────────
/**
 * Demande au navigateur de ne pas effacer les données de l'app quand le
 * téléphone manque de place. Renvoie true si c'est accordé.
 */
export async function demanderStockagePersistant(): Promise<boolean> {
  if (!navigator.storage?.persist) return false;
  if (await navigator.storage.persisted()) return true;
  return navigator.storage.persist();
}

/** Le stockage est-il déjà protégé ? (null = le navigateur ne le dit pas) */
export async function stockageEstPersistant(): Promise<boolean | null> {
  if (!navigator.storage?.persisted) return null;
  return navigator.storage.persisted();
}

// ─── Minuteur de l'iPhone (via l'app Raccourcis) ─────────────────────
/**
 * Lance le Raccourci Apple nommé "nomRaccourci" en lui envoyant la durée en secondes.
 * Ce raccourci démarre le minuteur de l'app Horloge (voir le README pour le créer).
 */
export function lancerMinuteurIphone(dureeSec: number, nomRaccourci: string): void {
  const nom = encodeURIComponent(nomRaccourci);
  window.location.href = `shortcuts://run-shortcut?name=${nom}&input=text&text=${Math.round(dureeSec)}`;
}
