// Point d'entrée : affiche l'application dans la page index.html.

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { demanderStockagePersistant, relancerSonAuToucher } from './lib/appareil';
import './styles.css';

// Dès le lancement : on demande que les données ne soient pas effacées automatiquement
void demanderStockagePersistant();
// Le son coupé par l'iPhone (appel, verrouillage) repart au prochain toucher
relancerSonAuToucher();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
