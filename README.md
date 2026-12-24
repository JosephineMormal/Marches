# Suivi des marchés publics — guide d’installation

Outil web (HTML + base Firebase) pour planifier les marchés à venir (rétroplanning en Gantt) et suivre les contrats en cours. Il est hébergé gratuitement sur GitHub Pages et s’installe comme une application Chrome.

Compter environ 30 minutes pour la première mise en place. Aucune ligne de commande n’est nécessaire : tout se fait dans la console Firebase et sur le site GitHub.

## Contenu du dossier

| Fichier | Rôle |
|---|---|
| `index.html`, `core.js`, `app.js` | L’outil lui-même |
| `firebase-config.js` | **À compléter** avec la configuration de votre projet Firebase (étape 2) |
| `firestore.rules` | Règles de sécurité de la base, à coller dans la console Firebase (étape 4) |
| `seed-data.js` | Procédures types, options, services et jeu d’exemple fictif, chargeables au premier lancement |
| `manifest.json`, `sw.js`, `icons/` | Installation comme application Chrome et ouverture hors connexion |
| `lib/` | Bibliothèque Firebase 13.5.1 (copie officielle, licence Apache 2.0), embarquée pour fonctionner sans dépendre d’un site externe |
| `fonts/` | Police Manrope (licence SIL Open Font License, fichier `OFL-Manrope.txt`) |

## 1. Créer le projet Firebase

1. Allez sur https://console.firebase.google.com et connectez-vous avec un compte Google de la collectivité (de préférence un compte de service partagé plutôt que personnel).
2. **Créer un projet**, par exemple `suivi-marches`. Google Analytics n’est pas nécessaire. Le forfait gratuit « Spark » suffit.

## 2. Déclarer l’application web et récupérer la configuration

1. Dans le projet : ⚙️ **Paramètres du projet** › **Vos applications** › icône **Web** (`</>`).
2. Donnez un nom (par exemple « Outil marchés »). Ne cochez pas Firebase Hosting.
3. Firebase affiche un bloc `const firebaseConfig = { apiKey: ..., authDomain: ..., ... }`.
4. Ouvrez `firebase-config.js` et remplacez chaque `A_REMPLACER` par la valeur correspondante.

Ces valeurs ne sont pas secrètes : elles peuvent être publiées sur GitHub. La protection des données repose sur les règles de l’étape 4.

## 3. Activer la connexion par e-mail

1. **Authentication** › **Commencer** › onglet **Mode de connexion** › **Adresse e-mail/Mot de passe** › Activer › Enregistrer.
2. Onglet **Modèles** › langue des modèles (icône crayon en bas) › **Français**. Les e-mails de choix et de réinitialisation du mot de passe partiront alors en français.
3. Onglet **Paramètres** › **Domaines autorisés** › **Ajouter un domaine** : `VOTRE-COMPTE.github.io` (votre identifiant GitHub, voir l’étape 5).

## 4. Créer la base et poser les règles de sécurité

1. **Firestore Database** › **Créer une base de données**.
2. Emplacement : `europe-west9 (Paris)` ou `eur3 (Europe)`. Il ne pourra plus être changé ensuite.
3. Choisissez **mode production**.
4. Onglet **Règles** : effacez le contenu, collez tout le fichier `firestore.rules`, puis cliquez sur **Publier**.

Ce que garantissent ces règles :

- **Éditeur** : voit et modifie tout.
- **Agent** : lit seulement les marchés où il a une tâche, les contrats de son service, ainsi que les référentiels (agents, instances, procédures). Il ne peut rien modifier.
- **Sans accès** (une personne qui se connecte pour la première fois) : ne voit rien, et une demande d’accès apparaît chez les éditeurs.

## 5. Publier l’outil sur GitHub Pages

1. Créez un compte sur https://github.com si besoin. Votre adresse sera `https://VOTRE-COMPTE.github.io/NOM-DU-DEPOT/`.
2. **New repository**, par exemple `suivi-marches`, en **Public**. GitHub Pages gratuit exige un dépôt public. Seul le code est public : les données restent dans Firebase, protégées par les règles.
3. Dans le dépôt : **Add file** › **Upload files**, puis glissez **tout le contenu** du dossier, y compris les sous-dossiers `lib` et `icons`. Cliquez sur **Commit changes**.
4. **Settings** › **Pages** › *Build and deployment* : Source **Deploy from a branch**, branche **main**, dossier **/ (root)** › **Save**.
5. Après une à deux minutes, l’outil est en ligne à `https://VOTRE-COMPTE.github.io/suivi-marches/`.

## 6. Premier éditeur (vous)

L’outil ne peut pas se donner lui-même le premier droit d’éditeur. Cette opération se fait une seule fois, dans la console :

1. Firebase › **Authentication** › **Utilisateurs** › **Ajouter un utilisateur** : votre e-mail et un mot de passe.
2. Ouvrez l’outil et connectez-vous. L’écran « Accès en attente » s’affiche : c’est normal, votre demande vient d’être créée.
3. Firebase › **Firestore Database** › collection `utilisateurs` › le document qui porte votre e-mail › champ `role` : remplacez `demande` par `editeur` (sans accent) › Mettre à jour.
4. Rechargez l’outil. Vous avez maintenant accès à tout.
5. **Paramètres** › **Premier lancement** :
   - **Charger les paramètres par défaut** : procédures types, options et services.
   - ou **Charger aussi les données d’exemple** : ajoute en plus des agents, instances, marchés et contrats fictifs pour découvrir l’outil. Vous pourrez les supprimer ensuite depuis l’outil.

## 7. Agents et accès des autres utilisateurs

Tout se gère dans **Paramètres › Agents**, une ligne par personne :

1. Pour ajouter quelqu’un, renseignez son adresse e-mail (facultative), son nom, son rôle, son service et son équipe, puis cliquez sur **Ajouter**. S’il y a une adresse, la personne reçoit un e-mail pour choisir son mot de passe. Pensez à lui dire de vérifier ses courriers indésirables.
2. Pour donner un accès à un agent existant, saisissez son adresse dans la colonne « Adresse e-mail ».
3. Le **rôle** se change directement dans le tableau : Agent (consulte les marchés où il a une tâche et les contrats de son service), Éditeur (voit et modifie tout) ou Sans accès.
4. Cliquez sur le **nom** pour renseigner les jours non travaillés et les absences.
5. **Supprimer** (deux clics) retire immédiatement tout accès. Son identifiant de connexion reste dans Firebase › Authentication, où vous pouvez l’effacer si vous le souhaitez.

Si une personne se connecte d’elle-même, sa demande apparaît en haut du tableau et dans la Vue d’ensemble : attribuez-lui un rôle, sa fiche agent est alors créée automatiquement.

## 8. Installer l’application dans Chrome

Envoyez le lien GitHub Pages aux utilisateurs. Dans Chrome, ils l’ouvrent puis cliquent sur l’icône **Installer** à droite de la barre d’adresse (ou menu ⋮ › **Caster, enregistrer et partager** › **Installer la page en tant qu’application**). L’outil s’ouvre alors dans sa propre fenêtre, avec son icône. Il reste consultable hors connexion avec les dernières données chargées.

## Mises à jour

Pour publier une nouvelle version, remplacez les fichiers modifiés dans le dépôt GitHub (Add file › Upload files). Ne remplacez **pas** `firebase-config.js` par la version vierge. Les utilisateurs reçoivent la nouvelle version à leur prochaine ouverture (deux ouvertures au plus pour l’application installée).

## Du marché au contrat

- **Attribution** (boîte de dialogue d’un marché, onglet Planification) : saisissez le ou les attributaires pressentis, leurs lots et cochez les pièces manquantes. Chaque courrier se télécharge au format Word, prêt à envoyer. La liste des pièces, le délai et le signataire se règlent dans Paramètres › Courriers. Vous pouvez aussi y télécharger le modèle Word, le mettre à votre charte (logo, police, pied de page) en gardant les champs entre accolades ({ATTRIBUTAIRE}, {SIRET}, {PIECES}…), puis le réimporter : tous les courriers suivront ce modèle.
- **Notification** : crée le contrat dans Contrats en cours, avec un lot par attributaire si le marché est alloti. Cochez les informations communes à tous les lots (titulaire, dates, reconductions) ; cliquez sur un lot pour compléter le reste.
- **Avenants** : dans la fiche d’un contrat. Une alerte rouge apparaît dès que les avenants cumulés atteignent 7,5 % du montant initial (fournitures et services) ou 12,5 % (travaux), soit avant les limites de 10 % et 15 % de l’article R. 2194-8 du code de la commande publique.
- **Journal du contrat** : tout agent qui voit le contrat peut y noter ce qui se passe bien ou non. Ces retours s’affichent dans le marché de renouvellement.
- **Notifications** (cloche en haut) : anniversaire de chaque contrat dont l’agent est gestionnaire ou référent, tâches en retard, avenants proches de la limite.

Après cette mise à jour, **recollez le fichier `firestore.rules`** dans la console Firebase (étape 4) et publiez-le : il autorise le journal des contrats et les notifications.

## Bon à savoir

- **Quotas gratuits Firebase** : 50 000 lectures et 20 000 écritures par jour, largement suffisants pour un service de quelques dizaines de personnes.
- **Sauvegarde** : les boutons « Copier pour Excel » exportent les plannings et les contrats. Pour une sauvegarde complète, la console Firebase propose l’export planifié de Firestore, qui nécessite le forfait payant Blaze.
- **Données** : la base est hébergée par Google, dans la région choisie à l’étape 4. Vérifiez ce point avec votre DPO si des données personnelles autres que les noms et absences des agents doivent y figurer.
