# TAFAQQUH (تفقه) — Spécifications Techniques & Directives (Gemini.md)

## 1. Vision et Objectif du Projet
**TAFAQQUH (تفقه - منصة فقه الصلاة ثلاثية الأبعاد)** est une application web éducative moderne, interactive et en **arabe (RTL natif)**, conçue pour enseigner la jurisprudence islamique (*fiqh*), en commençant par la prière (*Salat*) à l'aide de **modèles 3D animés et interactifs**.

* **Langue principale :** Arabe (`dir="rtl"`, `lang="ar"`).
* **Évolutivité multilingue :** Architecture i18n prête dès le départ pour basculer entre **AR** et **EN** (et plus tard FR) sans casser la mise en page (utilisation de propriétés CSS logiques : `margin-inline`, `padding-inline`, `border-inline-start`, etc.).

---

## 2. Identité Visuelle & Design System
* **Palette de couleurs :**
  * **Vert émeraude profond (Primaire) :** `#14533C` (hover : `#0E3E2C`, fond dégradé scène 3D : `#14533C` vers `#0B2E21`).
  * **Or mat (Accent) :** `#C9A24B` (bordures actives, points diacritiques, icônes clés).
  * **Fond de l'application :** `#F7F6F2` (blanc cassé / crème très doux).
  * **Cartes & panneaux :** `#FFFFFF` avec une bordure fine `1px solid #E8E5DC` et une ombre douce.
  * **Texte principal :** `#1A2420` (noir verdâtre très lisible).
  * **Texte secondaire :** `#5C6B64`.
* **Typographie :**
  * Police arabe principale : **`Cairo`** ou **`Tajawal`** (via Google Fonts).
  * Police latine secondaire (pour le logo `TAFAQQUH` et `AR | EN`) : **`Inter`** ou **`Cinzel`** / **`Playfair Display`** pour le titre de marque.
* **Rayons & Espacements :** Coins arrondis modernes (`border-radius: 12px` à `16px` pour les cartes, `8px` pour les boutons).

---

## 3. Animation d'Introduction (Splash Screen / Preloader)
À l'ouverture du site, afficher un écran de chargement plein écran (`position: fixed; inset: 0; z-index: 9999;`) sur fond crème `#F7F6F2` avec un léger motif géométrique islamique en filigrane.

### Séquence d'animation (~2.5 à 3 secondes) :
1. **0.0s – 1.5s (Calligraphie SVG) :** Le tracé calligraphique du logo **« تفقه »** se dessine trait par trait à l'encre verte (`#14533C`) via l'animation CSS/SVG `stroke-dasharray` et `stroke-dashoffset`.
2. **1.5s – 1.9s (Points dorés) :** Les points diacritiques dorés (`#C9A24B`) du *Ta* et du *Qaf* apparaissent en fondu (`opacity: 0 -> 1`, `scale: 0.8 -> 1`).
3. **1.9s – 2.3s (Marque) :** Le texte **`TAFAQQUH`** et le sous-titre *« Islamic Research Center »* / *« منصة فقه الصلاة ثلاثية الأبعاد »* glissent doucement vers le haut (`translateY(10px) -> 0`) en fondu.
4. **2.3s – 2.8s (Transition) :** L'overlay s'efface en douceur (`opacity: 0; pointer-events: none;`) pour révéler l'interface principale.

---

## 4. Architecture de l'Interface (Layout 3 Colonnes — Desktop RTL)

### A. En-tête fixe (Header)
* **À droite (Début en RTL) :**
  * Logo **تفقه | TAFAQQUH** + sous-titre *« منصة فقه الصلاة ثلاثية الأبعاد »*.
* **Au centre :**
  * Navigation horizontale : `الرئيسية` | **`فقه الصلاة`** (actif, souligné en vert `#14533C`) | `الوضوء` | `المناسك` | `المكتبة التفاعلية` | `دليل المعلم`.
* **À gauche (Fin en RTL) :**
  * Barre de recherche : *« ابحث عن حركة أو حكم فقهي... »*.
  * Bouton Mode Sombre / Clair (icône lune/soleil).
  * Sélecteur de langue : **`AR | EN`**.
  * Bouton principal vert : *« تسجيل الدخول »*.

### B. Colonne de Droite : Guide des Mouvements & Écoles (280px–320px)
1. **Titre :** `دليل حركات الصلاة`
2. **Stepper vertical numéroté (1 à 7) :**
   1. `تكبيرة الإحرام`
   2. `القيام وقراءة الفاتحة`
   3. **`الركوع`** *(actif par défaut, fond vert `#14533C`, texte blanc, mention `الحركة الحالية`)*
   4. `الاعتدال والرفع`
   5. `السجود الأول`
   6. `الجلوس بين السجدتين`
   7. `السجود الثاني`
3. **Sélecteur d'école juridique (`المذهب الفقهي`) :**
   * 4 boutons/onglets : **`المذهب الحنبلي`** (actif), `المذهب المالكي`, `المذهب الشافعي`, `المذهب الحنفي`.
   * Le clic met à jour dynamiquement le résumé ci-dessous et le panneau de gauche.
4. **Carte de résumé du mouvement selon l'école choisie :**
   * Ex. (Hanbalite - Ruku) : `الركوع المسنون في المذهب الحنبلي:`
     * *استواء الظهر موازياً للأرض (90°)*
     * *تمكين الكفين على الركبتين وتفريج الأصابع*
     * *مد العنق وعدم خفض الرأس أو رفعه*
     * *قول: سبحان ربي العظيم (ثلاثاً)*
   * Badge : `الركن الثالث • الطمأنينة واجبة`.

### C. Zone Centrale : Visionneuse 3D Interactive (Flexible)
* **Scène WebGL / Three.js** (avec `OrbitControls` et fallback SVG/Canvas propre si le modèle `.glb` n'est pas encore chargé).
* **Contenu :** Personnage sur un tapis de prière effectuant le mouvement sélectionné (*Ruku*, *Sujud*, etc.).
* **Boutons de caméra flottants (en haut à gauche en RTL / haut droit visuel) :**
  * `عرض 360°`
  * `منظر جانبي` (actif par défaut)
  * `منظر أمامي`
  * `منظر علوي`
* **Annotations 3D flottantes (Hotspots) :**
  * `90° استواء الظهر` (avec arc de mesure d'angle)
  * `الرأس حذاء الظهر`
  * `تمكين الكفين`
* **Barre de contrôle d'animation (en bas) :**
  * Bouton Play / Pause et Reset.
  * Barre de progression interactive avec étapes : `النزول ← الركوع ← الرفع` et timer (`00:04 / 00:10`).
  * Sélecteur de vitesse : `1x` | `0.5x (عرض بطيء)`.

### D. Colonne de Gauche : Règles, Comparaisons & Outils (280px–320px)
1. **Bloc `أحكام الركوع وفروق المذاهب` :**
   * Comparaison concise entre les écoles (ex. Hanbalite vs Malékite).
2. **Interrupteur (Toggle) :** `عرض الهيكل العظمي والتوازن` (affiche/masque l'axe vertébral et l'angle de 90°).
3. **Lecteur Audio :** `تشغيل الصوت / الشرح الصوتي` (avec bouton play et barre d'onde visuelle).
4. **Encadré `الأدلة الشرعية` :**
   * Citation du hadith : *قال ﷺ: «ثم اركع حتى تطمئن راكعاً»*.
5. **Boutons d'action :**
   * Bouton plein vert : `معاينة ثلاثية الأبعاد كاملة` (mode plein écran).
   * Bouton contour : `تحميل دليل الحركة` (téléchargement PDF/fiche).

---

## 5. Stack Technique Recommandée
* **Frontend :** React (Vite) ou Next.js + Tailwind CSS (avec support RTL).
* **3D :** Three.js (`@react-three/fiber` + `@react-three/drei`) ou `<canvas>` Three.js natif.
* **Icônes :** `lucide-react`.
* **Animations UI :** Framer Motion + CSS/SVG natif pour le Splash Screen.
* **État global :** Zustand ou React Context pour synchroniser : `activeStep`, `activeMadhhab`, `cameraView`, `playbackSpeed`, `isPlaying`, `showSkeleton`, `lang` (`ar` | `en`), `theme` (`light` | `dark`).