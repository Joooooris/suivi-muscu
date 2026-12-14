// Fonctions liées au téléphone : son, vibration, écran allumé, minuteur de l'iPhone.

import { useEffect } from 'react';

// ─── Son ─────────────────────────────────────────────────────────────
let contexteAudio: AudioContext | null = null;

/**
 * Prépare le son. À appeler pendant un toucher de l'utilisateur (ex. cocher une série) :
 * l'iPhone n'autorise une page à faire du bruit qu'après une action de l'utilisateur.
 */
export function preparerSon(): void {
  try {
    // Safari (iOS 16.4+) : "transient" = sons courts de notification,
    // pensé pour passer par-dessus la musique sans la couper.
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) nav.audioSession.type = 'transient';

    if (!contexteAudio) contexteAudio = new AudioContext();
    if (contexteAudio.state === 'suspended') void contexteAudio.resume();
  } catch {
    // Son indisponible sur ce navigateur : on continue sans.
  }
}

/** Joue trois bips courts (son généré, aucun fichier audio nécessaire) */
export function jouerBip(): void {
  const ctx = contexteAudio;
  if (!ctx) return;
  if (ctx.state === 'suspended') void ctx.resume();

  for (let i = 0; i < 3; i++) {
    const debut = ctx.currentTime + i * 0.3;
    const oscillateur = ctx.createOscillator();
    const volume = ctx.createGain();
    oscillateur.type = 'sine';
    oscillateur.frequency.value = 880; // note La aiguë
    // Montée puis descente rapide du volume : un "bip" propre, sans clic
    volume.gain.setValueAtTime(0.0001, debut);
    volume.gain.exponentialRampToValueAtTime(0.6, debut + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, debut + 0.2);
    oscillateur.connect(volume).connect(ctx.destination);
    oscillateur.start(debut);
    oscillateur.stop(debut + 0.22);
  }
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
