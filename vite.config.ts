import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Configuration de Vite (l'outil qui lance l'app en local et prépare la version publiée).
export default defineConfig({
  // Sur GitHub Pages, l'app est servie à l'adresse https://<pseudo>.github.io/suivi-muscu/
  // "base" doit donc correspondre au nom du repo GitHub.
  base: '/suivi-muscu/',

  plugins: [
    react(),

    // PWA : rend l'app installable sur l'écran d'accueil et utilisable hors ligne.
    VitePWA({
      // Une nouvelle version publiée est installée automatiquement au prochain lancement
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],

      // Le "manifest" décrit l'app au téléphone : nom, icônes, couleurs…
      manifest: {
        name: 'Suivi Muscu',
        short_name: 'Muscu',
        description: 'Suivi de mes séances et de mes progrès en musculation',
        lang: 'fr',
        display: 'standalone', // s'ouvre en plein écran, sans barre d'adresse
        orientation: 'portrait',
        background_color: '#0f1115',
        theme_color: '#0f1115',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          // "maskable" : Android peut découper l'icône en rond ou en carré arrondi
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },

      // Le "service worker" garde une copie de tous les fichiers de l'app sur le téléphone :
      // elle s'ouvre même sans réseau (pratique dans une salle en sous-sol).
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
      },
    }),
  ],
});
