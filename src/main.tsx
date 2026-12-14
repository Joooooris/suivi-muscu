// Point d'entrée : affiche l'application dans la page index.html.

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { demanderStockagePersistant } from './lib/appareil';
import './styles.css';

// Dès le lancement : on demande que les données ne soient pas effacées automatiquement
void demanderStockagePersistant();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
