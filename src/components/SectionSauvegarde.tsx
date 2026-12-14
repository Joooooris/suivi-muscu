// Section "Sauvegarde" de l'onglet Réglages : exporter, restaurer, protéger les données.

import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { db } from '../db/database';
import { useReglages } from '../db/reglages';
import { exporterDonnees, lireSauvegarde, restaurerSauvegarde } from '../db/sauvegarde';
import { demanderStockagePersistant, stockageEstPersistant } from '../lib/appareil';
import { ilYA } from '../lib/dates';

export default function SectionSauvegarde() {
  const reglages = useReglages();
  const nbSeances = useLiveQuery(() => db.seances.where('statut').equals('terminee').count(), []);
  const nbExercices = useLiveQuery(() => db.exercices.count(), []);
  const [message, setMessage] = useState('');
  const [erreur, setErreur] = useState('');
  const [protege, setProtege] = useState<boolean | null>(null);
  const champFichier = useRef<HTMLInputElement>(null);

  // Le stockage est-il protégé contre l'effacement automatique ?
  useEffect(() => {
    void stockageEstPersistant().then(setProtege);
  }, []);

  async function sauvegarder() {
    setMessage('');
    setErreur('');
    try {
      const resultat = await exporterDonnees();
      if (resultat === 'fait') setMessage('Sauvegarde créée ✓');
    } catch {
      setErreur("La sauvegarde n'a pas pu être créée. Réessaie.");
    }
  }

  async function fichierChoisi(e: ChangeEvent<HTMLInputElement>) {
    setMessage('');
    setErreur('');
    const fichier = e.target.files?.[0];
    e.target.value = ''; // permet de rechoisir le même fichier ensuite
    if (!fichier) return;

    try {
      const sauvegarde = lireSauvegarde(await fichier.text());
      const date = new Date(sauvegarde.exporteLe).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
      const nb = sauvegarde.seances.filter((s) => s.statut === 'terminee').length;
      const ok = window.confirm(
        `Restaurer la sauvegarde du ${date} (${nb} séance${nb > 1 ? 's' : ''}) ?\n\n` +
          'Toutes les données actuelles de l’app seront remplacées par celles du fichier.',
      );
      if (!ok) return;
      await restaurerSauvegarde(sauvegarde);
      setMessage('Données restaurées ✓');
    } catch (err) {
      setErreur(err instanceof Error ? err.message : 'La restauration a échoué.');
    }
  }

  async function proteger() {
    const accorde = await demanderStockagePersistant();
    setProtege(accorde);
    if (!accorde) {
      setErreur(
        'Le navigateur a refusé pour l’instant. Installer l’app sur l’écran d’accueil aide souvent à l’obtenir.',
      );
    }
  }

  return (
    <>
      <h2 className="titre-groupe">Sauvegarde de mes données</h2>
      <div className="carte">
        <p className="aide">
          Tes données sont enregistrées uniquement sur ce téléphone ({nbSeances ?? '…'} séance
          {(nbSeances ?? 0) > 1 ? 's' : ''}, {nbExercices ?? '…'} exercice
          {(nbExercices ?? 0) > 1 ? 's' : ''}). Sauvegarde-les
          régulièrement dans un fichier : sur iPhone, choisis « Enregistrer dans Fichiers » puis
          iCloud Drive.
        </p>
        <p className="derniere-sauvegarde">
          Dernière sauvegarde :{' '}
          <strong>
            {reglages.derniereSauvegarde ? ilYA(reglages.derniereSauvegarde) : 'jamais'}
          </strong>
        </p>

        <button className="bouton principal" onClick={() => void sauvegarder()}>
          💾 Sauvegarder mes données
        </button>
        <button className="bouton secondaire" onClick={() => champFichier.current?.click()}>
          Restaurer depuis un fichier…
        </button>
        {/* Sélecteur de fichier invisible, ouvert par le bouton ci-dessus */}
        <input
          ref={champFichier}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => void fichierChoisi(e)}
        />

        {message && <p className="bandeau-succes">{message}</p>}
        {erreur && <p className="erreur">{erreur}</p>}

        <p className="aide">
          Protection contre l'effacement automatique :{' '}
          <strong>
            {protege === null ? 'inconnue' : protege ? 'activée ✓' : 'non activée'}
          </strong>
        </p>
        {protege === false && (
          <button className="bouton secondaire" onClick={() => void proteger()}>
            Activer la protection
          </button>
        )}
      </div>
    </>
  );
}
