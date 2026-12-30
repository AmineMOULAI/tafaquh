# Plan de Développement — TAFAQQUH (تفقه)

## Phase 1 : Initialisation & Design System
- [ ] Initialiser le projet (React + Vite + Tailwind CSS ou HTML/CSS/JS modulaire selon le template).
- [ ] Configurer `index.html` avec `lang="ar" dir="rtl"`.
- [ ] Importer les polices Google Fonts (`Cairo` / `Tajawal` pour l'arabe, `Inter` pour les labels latins).
- [ ] Définir les variables CSS et couleurs de la charte (`#14533C`, `#C9A24B`, `#F7F6F2`).
- [ ] Mettre en place le système de thème (Clair / Sombre) et la structure i18n (`ar.json` / `en.json`).

## Phase 2 : Animation d'Introduction (Splash Screen)
- [ ] Créer le composant `SplashScreen` avec fond crème et motif géométrique islamique subtil.
- [ ] Intégrer le SVG calligraphié du logo **تفقه** avec animation `stroke-dashoffset`.
- [ ] Animer l'apparition séquentielle des points dorés (`#C9A24B`), puis du texte `TAFAQQUH`.
- [ ] Gérer la transition de sortie (`fade-out`) au bout de ~2.5s (avec option de passer l'intro au clic).

## Phase 3 : Données Fictives Structurées (Fiqh & Mouvements)
- [ ] Créer le fichier `src/data/prayerData.js` contenant :
  - Les 7 étapes de la prière (*Takbirat al-Ihram* à *Sujud II*).
  - Les règles spécifiques pour chaque école (*Hanbalite, Malékite, Chaféite, Hanafite*).
  - Les preuves textuelles (*Adilla* / Hadiths).
  - Les annotations 3D associées à chaque étape.

## Phase 4 : Interface Principale (3 Colonnes RTL)
- [ ] Construire le **Header** fixe avec logo, navigation, recherche, mode sombre, sélecteur `AR | EN` et bouton de connexion.
- [ ] Construire la **Colonne de Droite** :
  - Stepper vertical numéroté cliquable.
  - Onglets de sélection du *Madhhab*.
  - Carte de résumé dynamique du mouvement.
- [ ] Construire la **Colonne de Gauche** :
  - Cartes de comparaison des écoles.
  - Toggle `عرض الهيكل العظمي والتوازن`.
  - Lecteur audio simulé (`الشرح الصوتي`).
  - Encadré `الأدلة الشرعية` et boutons plein écran / téléchargement.

## Phase 5 : Visionneuse 3D Interactive (Zone Centrale)
- [ ] Mettre en place la scène Three.js / WebGL sur fond dégradé vert `#14533C`.
- [ ] Ajouter le tapis de prière texturé et le personnage articulé (modèle `.glb` ou mannequin 3D procédural animé pour le prototype).
- [ ] Implémenter les animations de transition (ex. *Ruku* avec dos à 90°).
- [ ] Connecter les boutons de caméra (`360°`, `جانبي`, `أمامي`, `علوي`) avec transitions fluides.
- [ ] Afficher les annotations 3D flottantes (`90° استواء الظهر`, `الرأس حذاء الظهر`, `تمكين الكفين`) et l'arc d'angle.
- [ ] Implémenter le calque squelette/équilibre activé par le toggle de la colonne de gauche.
- [ ] Connecter la barre de lecture (Play/Pause, timeline `00:00 -> 00:10`, vitesses `1x` / `0.5x`).

## Phase 6 : Finitions, Responsive & Tests
- [ ] Rendre la mise en page responsive (tablette et mobile : tiroirs ou onglets pour les colonnes latérales).
- [ ] Vérifier le bon fonctionnement du mode `AR | EN` (bascule RTL ↔ LTR).
- [ ] Tester le mode plein écran de la vue 3D.
- [ ] Optimiser les performances WebGL et les temps de chargement.