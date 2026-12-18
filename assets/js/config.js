/* ==========================================================================
   CONFIGURATION DU PORTFOLIO
   --------------------------------------------------------------------------
   C'est le SEUL fichier à modifier pour personnaliser le site.
   Remplacez les valeurs entre crochets [ ... ] par vos informations.
   Tant qu'une valeur reste entre crochets (ou vide), le site n'affiche
   aucun lien pour elle : aucun lien inventé n'est jamais généré.
   ========================================================================== */

window.PORTFOLIO_CONFIG = {
  /* ---------- Identité ---------- */
  pseudo: "Eklm",
  age: 20,
  avatar: "assets/img/avatar.png", // photo de profil ("" pour l'enlever)
  role: "Web Developer",
  tagline:
    "Je suis développeur web passionné par la création de sites modernes, performants et intuitifs.",

  /* ---------- Contact ----------
     discord : votre nom d'utilisateur Discord (ex. "monpseudo")
     email   : votre adresse email (ex. "moi@exemple.com")
     github  : (optionnel) ajoutez github: "pseudo" pour afficher la carte GitHub */
  contact: {
    discord: "_eklm_",
    email: "[TON EMAIL]",
  },

  /* ---------- À propos ----------
     Ajustez ces paragraphes pour qu'ils reflètent exactement votre parcours. */
  about: {
    paragraphs: [
      "Je développe depuis deux ans et demi : scripts FiveM, bases de serveurs et sites web. J'aime construire des outils concrets, utilisés tous les jours par une vraie communauté.",
      "Pendant deux ans, j'ai été développeur pour RedStart, un serveur FiveM qui réunissait plus de 400 joueurs chaque soir. Nous étions deux développeurs : j'ai réalisé leurs scripts, leur base, leur site web et leur boutique.",
      "Cette expérience m'a appris à livrer du code fiable pour une communauté active, à corriger vite quand un problème survient et à travailler en binôme. Je souhaite aujourd'hui mettre ces compétences au service de l'équipe de développement de ce serveur et continuer à progresser avec elle.",
    ],
    values: [
      {
        title: "Code lisible",
        text: "Un code clair, commenté quand c'est utile, que l'équipe peut relire et reprendre facilement.",
      },
      {
        title: "Travail en équipe",
        text: "Communication régulière, écoute des retours et respect des conventions du projet.",
      },
      {
        title: "Envie de progresser",
        text: "Curiosité pour les bonnes pratiques et les nouveaux outils, et plaisir d'apprendre des autres.",
      },
    ],
  },

  /* ---------- Chiffres clés ---------- */
  stats: [
    { value: "2,5 ans", label: "de développement" },
    { value: "2 ans", label: "chez RedStart" },
    { value: "400+", label: "joueurs par soir sur RedStart" },
    { value: "2", label: "développeurs dans l'équipe" },
  ],

  /* ---------- Expérience ---------- */
  experience: [
    {
      role: "Développeur FiveM & web",
      org: "RedStart — serveur FiveM",
      period: "Ancienne mission · 2 ans",
      text: "Développeur au sein d'une équipe de deux, sur un serveur réunissant plus de 400 joueurs chaque soir.",
      deliverables: ["Scripts FiveM", "Base du serveur", "Site web", "Boutique en ligne"],
    },
  ],

  /* ---------- Compétences ----------
     level : laissez null tant que vous n'avez pas choisi votre niveau.
             Valeurs possibles : "debutant", "intermediaire", "avance".
     Ajoutez, retirez ou réordonnez librement les entrées.
     icon  : code | layers | braces | type | grid | server | devices | git | gamepad | cart
     featured : true = carte mise en avant (large), note : petite mention sous le titre  */
  skills: [
    { name: "Scripts FiveM", icon: "gamepad", level: null, featured: true, note: "Utilisé en production · RedStart", description: "Scripts et base de serveur FiveM développés et maintenus pendant deux ans pour plus de 400 joueurs par soir." },
    { name: "Sites web & boutiques", icon: "cart", level: null, featured: true, note: "Utilisé en production · RedStart", description: "Site web et boutique en ligne réalisés pour le serveur RedStart." },
    { name: "HTML5", icon: "code", level: null, description: "Structure sémantique des pages, accessibilité et balises SEO." },
    { name: "CSS3", icon: "layers", level: null, description: "Mise en page Flexbox et Grid, animations et variables CSS." },
    { name: "JavaScript", icon: "braces", level: null, description: "Interactivité, manipulation du DOM et appels d'API." },
    { name: "TypeScript", icon: "type", level: null, description: "Typage statique pour un code plus fiable et maintenable." },
    { name: "React", icon: "grid", level: null, description: "Interfaces découpées en composants réutilisables." },
    { name: "Node.js", icon: "server", level: null, description: "JavaScript côté serveur : API, scripts et outils." },
    { name: "Responsive Design", icon: "devices", level: null, description: "Interfaces adaptées au mobile, à la tablette et au PC." },
    { name: "Git et GitHub", icon: "git", level: null, description: "Versionnage, branches, pull requests et collaboration." },
  ],

  /* ---------- Réalisations (projets réels) ----------
     images   : captures affichées dans la visionneuse (la 1re sert d'aperçu si preview est vide)
     url      : lien public du projet ("" si aucun)
     featured : true = grande carte sur toute la largeur                    */
  works: [
    {
      title: "Alpha-Studio",
      category: "Site web",
      description:
        "Site vitrine d'un studio de création de sites pour artisans, commerces et indépendants : services, réalisations, processus de travail, FAQ et formulaire de demande de devis.",
      tech: ["Site vitrine", "Responsive", "GitHub Pages"],
      preview: "assets/img/projects/alpha-studio.webp",
      images: [{ src: "assets/img/projects/alpha-studio.webp", caption: "Alpha-Studio — section Services" }],
      url: "https://eklm180.github.io/ALPHA-STUDIOO/",
      featured: true,
    },
    {
      title: "Site paysagiste",
      category: "Site web · démo vidéo",
      description:
        "Site vitrine d'un paysagiste : rubriques Piscines & spas, Clôtures, Allées & accès et Jardins & terrasses, fiches de réalisations détaillées, transitions animées entre les sections et bouton de demande de devis.",
      tech: ["Site vitrine", "Animations", "Démo vidéo"],
      // video  : la vidéo lue en boucle sur la carte (sans son) et en grand dans la visionneuse
      // poster : l'image affichée le temps que la vidéo charge
      video: "assets/video/site-paysagiste.mp4",
      poster: "assets/video/site-paysagiste.webp",
      images: [],
      url: "",
      featured: true,
    },
    {
      title: "Menu d'animations",
      category: "Interface FiveM",
      description:
        "Menu en jeu pour lancer des emotes : catégories, recherche, favoris, séquences d'animations enchaînées, raccourcis clavier et FAQ intégrée.",
      tech: ["FiveM", "NUI", "Interface en jeu"],
      preview: "assets/img/projects/anim-apercu.webp",
      images: [
        { src: "assets/img/projects/anim-liste.webp", caption: "Liste des animations par catégorie" },
        { src: "assets/img/projects/anim-sequence.webp", caption: "Création de séquences d'animations" },
        { src: "assets/img/projects/anim-favoris.webp", caption: "Favoris rapides et séquences" },
        { src: "assets/img/projects/anim-faq.webp", caption: "FAQ intégrée au menu" },
      ],
      url: "",
    },
    {
      title: "Inventaire",
      category: "Interface FiveM",
      description:
        "Inventaire avec hotbar, tenue du personnage, actions utiliser / donner / jeter, et panneau de personnalisation du thème (couleurs, opacités, police, effets).",
      tech: ["FiveM", "NUI", "Interface en jeu"],
      preview: "assets/img/projects/inventaire.webp",
      images: [
        { src: "assets/img/projects/inventaire.webp", caption: "Inventaire, hotbar et tenue du personnage" },
        { src: "assets/img/projects/inventaire-theme.webp", caption: "Personnalisation du thème de l'inventaire" },
      ],
      url: "",
    },
    {
      title: "Personnalisation d'armes",
      category: "Interface FiveM",
      description:
        "Atelier d'armes : accessoires (bouche, lampe, viseur), skins d'apparence, aperçu en direct, et boutons appliquer / réinitialiser.",
      tech: ["FiveM", "NUI", "Interface en jeu"],
      preview: "assets/img/projects/armes.webp",
      images: [{ src: "assets/img/projects/armes.webp", caption: "Personnalisation de la SMG MK2" }],
      url: "",
    },
    {
      title: "Menu pause roleplay",
      category: "Interface FiveM",
      description:
        "Menu pause de serveur roleplay : informations du joueur, accès Discord et boutique, métier et organisation, compte bancaire et inventaire.",
      tech: ["FiveM", "NUI", "Interface en jeu"],
      preview: "assets/img/projects/menu-pause.webp",
      images: [{ src: "assets/img/projects/menu-pause.webp", caption: "Menu pause « YourServer Roleplay »" }],
      url: "",
    },
  ],
};
