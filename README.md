# Suivi Muscu

Application web pour noter ses séances de musculation et suivre ses progrès, pensée pour le téléphone.

- **Séances** : exercices, séries × reps × charge, valeurs reprises de la dernière fois, modèles de séance, notes.
- **Chrono de repos** : lancé en cochant une série, préréglages 1 min / 1 min 30 / 2 min / 3 min, ±15 s, son à la fin.
- **Historique** : toutes les séances, filtre par exercice, modifier / refaire / supprimer.
- **Progrès** : records personnels et courbes (charge max, 1RM estimé, volume, total de reps).
- **Sauvegarde** : export et import d'un fichier, rappel toutes les 2 semaines.

L'app est **100 % statique** : pas de serveur ni de compte. Tes données restent **uniquement sur ton téléphone**. L'app s'installe sur l'écran d'accueil et fonctionne sans réseau.

---

## Sommaire

1. [Lancer l'app sur ton ordinateur](#1-lancer-lapp-sur-ton-ordinateur)
2. [Mettre l'app en ligne avec GitHub](#2-mettre-lapp-en-ligne-avec-github)
3. [Installer l'app sur ton téléphone](#3-installer-lapp-sur-ton-téléphone)
4. [Le minuteur de l'iPhone (facultatif)](#4-le-minuteur-de-liphone-facultatif)
5. [Sauvegarder et changer de téléphone](#5-sauvegarder-et-changer-de-téléphone)
6. [Modifier l'app plus tard](#6-modifier-lapp-plus-tard)
7. [Ce que l'iPhone ne permet pas](#7-ce-que-liphone-ne-permet-pas)
8. [Organisation du code](#8-organisation-du-code)

---

## 1. Lancer l'app sur ton ordinateur

Il faut **Node.js** (version LTS) et **Git**. Sous Windows, tu peux les installer dans PowerShell :

```powershell
winget install OpenJS.NodeJS.LTS Git.Git
```

Ferme puis rouvre PowerShell. Place-toi ensuite dans le dossier du projet et installe les dépendances (une seule fois) :

```powershell
npm install
```

Lance l'app :

```powershell
npm run dev
```

Ouvre l'adresse affichée (`http://localhost:5173/suivi-muscu/`). Les modifications du code apparaissent tout de suite. `Ctrl + C` arrête l'app.

> **Sur ton téléphone, en Wi-Fi :** la ligne `Network` affiche une adresse du type `http://192.168.1.20:5173/suivi-muscu/`. Elle s'ouvre depuis un téléphone connecté au même Wi-Fi. C'est pratique pour tester, mais l'installation et le mode hors ligne ne marchent qu'avec la version en ligne (partie 2).

Pour vérifier la version qui sera publiée :

```powershell
npm run build
```

```powershell
npm run preview
```

---

## 2. Mettre l'app en ligne avec GitHub

GitHub Pages héberge gratuitement l'app. Ensuite, chaque modification envoyée sur GitHub est remise en ligne automatiquement (fichier `.github/workflows/deploy.yml`).

### a) Créer le dépôt

1. Crée un compte sur <https://github.com> si tu n'en as pas.
2. En haut à droite, **+** → **New repository**.
3. **Repository name** : `suivi-muscu` (exactement, voir l'encadré ci-dessous).
4. Choisis **Public**. GitHub Pages est gratuit pour les dépôts publics. Seul le code est visible : tes séances restent sur ton téléphone.
5. Ne coche **rien** d'autre (pas de README, pas de .gitignore), puis **Create repository**.

> **Un autre nom ?** L'adresse de l'app contient le nom du dépôt. Si tu en choisis un autre, remplace `/suivi-muscu/` par `/ton-nom/` dans `vite.config.ts` (ligne `base`).

### b) Activer GitHub Pages

Dans le dépôt : **Settings** → **Pages** (menu de gauche) → **Build and deployment** → **Source** : choisis **GitHub Actions**.

### c) Envoyer le code (une seule fois)

Dans PowerShell, depuis le dossier du projet. Commence par te présenter à Git (une seule fois par ordinateur). Pour l'e-mail, tu peux utiliser l'adresse « noreply » donnée par GitHub dans **Settings → Emails** : ton vrai e-mail reste alors privé.

```powershell
git config --global user.name "Ton prénom"
```

```powershell
git config --global user.email "ton-adresse@exemple.com"
```

Puis enregistre le projet et envoie-le (remplace `TON-PSEUDO` par ton pseudo GitHub) :

```powershell
git init -b main
```

```powershell
git add .
```

```powershell
git commit -m "Première version de Suivi Muscu"
```

```powershell
git remote add origin https://github.com/TON-PSEUDO/suivi-muscu.git
```

```powershell
git push -u origin main
```

Au premier `git push`, une fenêtre s'ouvre pour te connecter à GitHub : accepte.

### d) Attendre la mise en ligne

Dans le dépôt, l'onglet **Actions** montre « Mise en ligne » en cours (environ 1 minute). Quand la pastille est verte ✅, l'app est disponible à :

```
https://TON-PSEUDO.github.io/suivi-muscu/
```

Si la pastille est rouge ❌ : vérifie l'étape b (Source = GitHub Actions). Puis **Actions** → **Mise en ligne** → **Run workflow** pour relancer.

---

## 3. Installer l'app sur ton téléphone

### iPhone

1. Ouvre `https://TON-PSEUDO.github.io/suivi-muscu/` dans **Chrome** ou **Safari**.
2. Touche le bouton **Partager** (carré avec une flèche vers le haut) :
   - dans Chrome, il se trouve dans la barre d'adresse ;
   - dans Safari, en bas de l'écran.
3. Choisis **Sur l'écran d'accueil** (« Ajouter à l'écran d'accueil »), puis **Ajouter**.
4. Lance désormais l'app **depuis l'icône Muscu** : elle s'ouvre en plein écran, comme une vraie app.

> ⚠️ **Important sur iPhone :** l'app de l'écran d'accueil a **ses propres données**, séparées de celles de Chrome ou de Safari. Utilise toujours l'icône. Si tu as déjà noté des séances dans un onglet du navigateur : **Sauvegarder** dans l'onglet, puis **Restaurer** dans l'app installée (partie 5).

### Android

1. Ouvre l'adresse dans **Chrome**.
2. Menu **⋮** → **Installer l'application** (ou « Ajouter à l'écran d'accueil »).

### Mises à jour

Quand une nouvelle version est mise en ligne, l'app se met à jour toute seule. Il suffit de la fermer complètement puis de la rouvrir (parfois deux fois).

---

## 4. Le minuteur de l'iPhone (facultatif)

Une app web ne peut pas sonner quand l'iPhone est verrouillé. Le bouton **📱 iPhone** contourne ce problème : il lance aussi le **minuteur de l'app Horloge**, qui sonne même écran verrouillé. Il passe par un raccourci Apple, à créer une seule fois :

1. Ouvre l'app **Raccourcis** (installée d'office sur l'iPhone).
2. Touche **+** pour créer un raccourci.
3. **Ajouter une action** → cherche **Démarrer le minuteur** (app Horloge).
4. Touche la durée, choisis la variable **Entrée du raccourci**, puis l'unité **secondes**.
5. Renomme le raccourci exactement **`Repos muscu`** (menu en haut → Renommer).
6. Dans Suivi Muscu : **Réglages** → active **Bouton « 📱 iPhone »** → **Tester (minuteur de 10 s)**.

La première fois, l'iPhone demande l'autorisation d'ouvrir Raccourcis : accepte. L'iPhone bascule alors sur l'app Raccourcis le temps de lancer le minuteur. Reviens ensuite sur Muscu (lien « ◀ » en haut à gauche, ou balayage en bas de l'écran).

Si tu donnes un autre nom au raccourci, indique ce nom dans **Réglages** → **Nom du raccourci Apple**.

---

## 5. Sauvegarder et changer de téléphone

Les données ne sont **que sur le téléphone**. Si tu supprimes l'app, vides les données du navigateur ou changes de téléphone, elles sont perdues… sauf si tu as une sauvegarde.

- **Sauvegarder** : **Réglages** → **💾 Sauvegarder mes données**. Sur iPhone, choisis **Enregistrer dans Fichiers** → **iCloud Drive**. Le fichier s'appelle `suivi-muscu-AAAA-MM-JJ.json`.
- **Restaurer** : **Réglages** → **Restaurer depuis un fichier…** → choisis le fichier. Après confirmation, **toutes** les données actuelles de l'app sont remplacées par celles du fichier.
- **Rappel** : sans sauvegarde depuis 2 semaines, un bandeau te le rappelle (jamais pendant une séance).

**Nouveau téléphone** : sauvegarde sur l'ancien, installe l'app sur le nouveau (partie 3), puis restaure le fichier.

---

## 6. Modifier l'app plus tard

Après avoir modifié le code (testé avec `npm run dev`), envoie la modification :

```powershell
git add .
```

```powershell
git commit -m "Ce que j'ai changé"
```

```powershell
git push
```

GitHub remet l'app en ligne automatiquement. Tes données sur le téléphone ne sont pas touchées.

Pour changer l'icône : modifie `public/favicon.svg`, reporte les mêmes formes dans `scripts/generer-icones.ps1`, puis lance :

```powershell
powershell -ExecutionPolicy Bypass -File scripts\generer-icones.ps1
```

---

## 7. Ce que l'iPhone ne permet pas

- **Vibration** : Apple ne l'autorise pas aux apps web. Elle marche sur Android.
- **Son à la fin du repos** : seulement si l'app est affichée à l'écran, pas écran verrouillé. En mode silencieux, l'option **Réglages → Sonner même en mode silencieux** (activée par défaut) fait passer le bip. En contrepartie, ta musique peut se mettre en pause au moment du bip. Si tu verrouilles l'écran entre les séries, utilise le minuteur de l'iPhone (partie 4).
- **« Annuler la saisie » en secouant le téléphone** : c'est une fonction de l'iPhone. L'app efface l'historique de frappe dès que tu quittes un champ, ce qui devrait éviter la pop-up. Si elle apparaît encore, tu peux couper cette fonction pour tout le téléphone : **Réglages de l'iPhone → Accessibilité → Toucher → Secouer pour annuler**.
- **Chrono écran verrouillé** : il ne sonne pas, mais il reste juste. Il repart de l'heure de fin prévue, donc en rouvrant l'app tu vois le temps exact restant.
- **Écran toujours allumé** pendant une séance : demandé à l'iPhone, qui l'accepte selon la version d'iOS.

---

## 8. Organisation du code

Le code est en **TypeScript + React**, construit avec **Vite**. Les données sont dans **IndexedDB** (via Dexie) et les graphiques utilisent **Recharts**. Le code est commenté en français.

```
.github/workflows/deploy.yml   Mise en ligne automatique sur GitHub Pages
public/                        Icônes de l'app
scripts/generer-icones.ps1     Fabrique les icônes PNG
vite.config.ts                 Adresse de l'app (base) + réglages PWA (installation, hors ligne)
src/
  main.tsx, App.tsx            Démarrage de l'app et liste des pages
  types.ts                     Forme des données (exercice, séance, série…)
  styles.css                   Apparence (mode sombre, gros boutons)
  db/                          Lecture et écriture des données
    database.ts, seed.ts         base de données + exercices de départ
    exercices.ts, seances.ts     ajouter / modifier / supprimer
    reglages.ts, sauvegarde.ts   réglages, export / import
  lib/                         Outils : dates, nombres, calculs de stats, son, vibration…
  chrono/                      Chrono de repos (barre en bas de l'écran)
  seance/                      Écran de saisie d'une séance
  pages/                       Un fichier par écran (Séance, Historique, Progrès, Exercices, Réglages)
  components/                  Petits éléments réutilisés (boutons, champs, graphique…)
```

**Calculs** (fichier `src/lib/stats.ts`) : seules les séries **cochées** comptent.

- **1RM estimé (Epley)** = charge × (1 + reps / 30)
- **Volume** = somme des reps × charge
- **Exercices au poids du corps** : la charge utilisée = poids de corps de la séance + lest. Un lest négatif correspond à une aide par élastique.
