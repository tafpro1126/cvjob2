import { TimelineEvent, SkillCategory, ProjectCase, ServiceOffering } from '../types.ts';
import { FACEBOOK_ADS_PROJECT } from './projects/facebookAds.ts';

export const PERSONAL_INFO = {
  name: 'Marion Moun',
  title: 'Titulaire LPAE (ESGAE) | Stage en Gestion, Commerce, Comptabilité & Recouvrement',
  degree: 'Licence Professionnelle en Administration des Entreprises (LPAE)',
  school: 'ESGAE (École Supérieure de Gestion et d’Administration des Entreprises)',
  location: 'Brazzaville',
  phone1: '+242 06 113 38 15',
  phone2: '+242 06 406 50 70',
  phone1Raw: '242061133815',
  phone2Raw: '242064065070',
  email: 'glory3marrion71@gmail.com',
  legalEditorName: 'Valry Moun',
  legalEditorStatus: 'personne physique, Brazzaville, Congo',
  legalEditorEmail: 'valryboulot371@gmail.com',
  publicationDirector: 'Marion Moun',
  hostInfo: 'Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, États-Unis · +1 (650) 319-8930 · cloudflare.com',
  driverLicense: 'Permis B (en cours)',
  availability: 'À partir du 1er décembre 2026',
  cvDownloadUrl: '/assets/aistudio/jobcv2__2__ee637175.pdf',
  siteDomainPlaceholder: 'https://[DOMAINE_A_COMPLETER]',
  linkedInUrl: 'https://linkedin.com/in/[PROFIL_LINKEDIN_A_COMPLETER]',
  languages: 'Français (langue de travail), Anglais (intermédiaire, formation BYU-Pathway)',
  whyMePoints: [
    {
      title: 'Je viens pour apprendre',
      desc: 'Au début de mon parcours, je cherche avant tout une équipe auprès de laquelle observer, pratiquer et comprendre les exigences du terrain.',
    },
    {
      title: 'J’accepte les corrections et j’en tire des leçons',
      desc: 'Lors des travaux sur les déclarations DAS 1 & 2, les relectures d’un expert-comptable qui corrigeait mes erreurs m’ont beaucoup fait progresser.',
    },
    {
      title: 'Je peux faire gagner du temps avec les outils numériques',
      desc: 'Avec rigueur et polyvalence, j’utilise Word, Excel, PowerPoint, Canva ainsi que des bases d’automatisation (n8n, Zapier) et d’IA pour alléger les tâches répétitives.',
    },
  ],
};

export const TIMELINE_DATA: TimelineEvent[] = [
  {
    id: 'lpae-esgae',
    period: '2025 – 2026',
    title: 'Licence Professionnelle en Administration des Entreprises (LPAE)',
    organization: 'ESGAE (École Supérieure de Gestion et d’Administration des Entreprises)',
    location: 'Brazzaville',
    type: 'education',
    current: true,
    description:
      'Cours en gestion globale des organisations, comptabilité OHADA, droit commercial et gestion courante d’entreprise.',
    highlights: [
      'Bases académiques en comptabilité OHADA et suivi budgétaire',
      'Compréhension du fonctionnement administratif et commercial d’une PME',
    ],
  },
  {
    id: 'gfac-agent-collecteur',
    period: 'Août 2026',
    title: 'Technicien de surface et agent collecteur',
    organization: 'GFAC (Grande Foire Agricole du Congo)',
    location: 'Brazzaville',
    type: 'experience',
    description:
      'Intervention en tant que technicien de surface et agent collecteur à la Grande Foire Agricole du Congo (GFAC).',
    highlights: ['Août 2026 · GFAC (Grande Foire Agricole du Congo)'],
  },
  {
    id: 'masterclass-recouvrement',
    period: 'Mai 2026',
    title: 'Masterclass Recouvrement de créances (4 h)',
    organization: 'Stage de professionnalisation · ESGAE',
    location: 'Brazzaville',
    type: 'workshop',
    description:
      'Atelier de 4 heures suivi durant un stage de professionnalisation à l’ESGAE, avec quelques cas pratiques sur les relances et impayés (sans certificat).',
    highlights: [
      'Notions de balance âgée et repérage des retards de paiement',
      'Cas pratiques sur la relance graduelle J+3 à J+35 et l’approche amiable',
    ],
  },
  {
    id: 'aeulc-commissaire-comptes',
    period: '2025 – 2026',
    title: 'Commissaire aux comptes',
    organization: 'AEULC (Association des Étudiants de l’Université Libre du Congo)',
    location: 'Brazzaville',
    type: 'experience',
    description:
      'Poste de commissaire aux comptes occupé au sein de l’Association des Étudiants de l’Université Libre du Congo (AEULC).',
    highlights: ['Mandat de 2025 à 2026 · AEULC (Université Libre du Congo)'],
  },
  {
    id: 'projet-das',
    period: 'Février 2025',
    title: 'Participation au montage des DAS 1 & 2',
    organization: 'Un cabinet d’expertise comptable',
    location: 'Brazzaville',
    type: 'experience',
    description:
      'Participation au montage des déclarations annuelles des salaires (DAS 1 & 2), avec l’aide d’un expert-comptable qui relisait et corrigeait mes nombreuses erreurs.',
    highlights: [
      'Travail concret sur pièces préparatoires sous relecture constante',
      'Apprentissage par la correction et sensibilisation à la précision des chiffres',
    ],
  },
  {
    id: 'ulc-tronc-commun',
    period: '2023 – 2025',
    title: 'Tronc commun en gestion (L1 2023–2024 · L2 2024–2025)',
    organization: 'ULC (Université Libre du Congo)',
    location: 'Brazzaville',
    type: 'education',
    description:
      'Deux années d’apprentissage des bases en économie, introduction à la comptabilité, mathématiques financières et gestion.',
    highlights: [
      '1ère année Gestion Tronc Commun (2023–2024)',
      '2ème année Gestion Tronc Commun (2024–2025)',
    ],
  },
  {
    id: 'autoformation-numerique',
    period: 'Depuis Juillet 2023',
    title: 'Auto-formation web, outils numériques et IA',
    organization: 'Apprentissage en autonomie',
    location: 'Brazzaville',
    type: 'workshop',
    description:
      'Pratique personnelle des outils bureautiques et numériques : maîtrise régulière de Word, Excel, PowerPoint et Canva ; bases en automatisation (n8n, Zapier, API), publicité en ligne (Facebook Ads, TikTok Ads) et création web avec l’aide de l’IA.',
    highlights: [
      'Word, Excel, PowerPoint et Canva utilisés régulièrement',
      'Première campagne Facebook Ads réalisée (sans résultats concluants) et découverte des automatisations',
    ],
  },
  {
    id: 'good-vibes-serveur',
    period: 'Juillet – Septembre 2023',
    title: 'Serveur',
    organization: 'Good Vibes',
    location: 'Brazzaville',
    type: 'experience',
    description: 'Poste de serveur occupé chez Good Vibes.',
    highlights: ['Juillet à septembre 2023 · Good Vibes'],
  },
  {
    id: 'bac-d',
    period: '2022 – 2023',
    title: 'Baccalauréat Général Série D',
    organization: 'Formation secondaire',
    location: 'Brazzaville',
    type: 'education',
    description: 'Parcours scientifique développant la méthode et l’analyse chiffrée.',
    highlights: ['Année scolaire 2022 – 2023 · Obtenu en 2023 à Brazzaville'],
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'recouvrement',
    title: 'Recouvrement (Masterclass 4 h)',
    description:
      'Session de 4 heures à l’ESGAE (mai 2026), pendant un stage de professionnalisation : lois sur le recouvrement, étapes du recouvrement et de la gestion des impayés, exercices guidés. Pas de certificat ; j’ai gardé mon rapport corrigé par le coach.',
    skills: [
      {
        name: 'Balance âgée et suivi des échéances',
        tier: 2,
        levelLabel: 'Bases',
        description: 'Exercice : classer des factures par ancienneté de retard, avec de l’aide.',
      },
      {
        name: 'Plan de relance J+3 à J+35',
        tier: 2,
        levelLabel: 'Bases',
        description: 'Exercice : écrire un calendrier de relance pour un client qui ne paie pas, avec de l’aide.',
      },
      {
        name: 'Négociation amiable',
        tier: 2,
        levelLabel: 'Bases',
        description: 'Exercice guidé (jeu de rôle) : discuter avec un client qui ne peut pas payer tout de suite.',
      },
    ],
  },
  {
    id: 'comptabilite',
    title: 'Comptabilité & gestion (appris en LPAE)',
    description: 'Bases vues en cours de LPAE et lors d’une participation encadrée sur les DAS 1 & 2.',
    skills: [
      {
        name: 'Déclarations annuelles des salaires (DAS 1 & 2)',
        tier: 2,
        levelLabel: 'Bases',
        description:
          'J’ai établi la liste des employés et des prestataires de services avec leurs rémunérations annuelles, à partir des factures, dans les dossiers comptables (environ 12 salariés). L’expert-comptable est intervenu pour l’enregistrement dans les documents officiels et corrigeait mes erreurs. J’ai appris de mes erreurs et je veux gagner en autonomie.',
      },
      {
        name: 'Comptabilité OHADA',
        tier: 2,
        levelLabel: 'Bases',
        description:
          'Exercices avec l’aide du professeur : noter des achats et des ventes, enregistrer des pièces dans le journal, puis le grand livre et la balance.',
      },
      {
        name: 'Trésorerie et contrôle des dépenses',
        tier: 2,
        levelLabel: 'Bases',
        description: 'Exercice : remplir un tableau d’entrées et de sorties d’argent, avec de l’aide.',
      },
    ],
  },
  {
    id: 'commerce',
    title: 'Commerce',
    description: 'Notions théoriques vues durant le cursus en gestion, à mettre en pratique sur le terrain.',
    skills: [
      {
        name: 'Prospection et relation client',
        tier: 1,
        levelLabel: 'Notions',
        description: 'Étapes apprises en cours, jamais mises en pratique.',
      },
      {
        name: 'Plan d’action commercial',
        tier: 1,
        levelLabel: 'Notions',
        description: 'Méthode expliquée en cours, je n’en ai jamais écrit.',
      },
    ],
  },
  {
    id: 'management',
    title: 'Management',
    description: 'Organisation personnelle et travaux de groupe.',
    skills: [
      {
        name: 'Planification et priorisation',
        tier: 3,
        levelLabel: 'À l’aise',
        description: 'Je m’organise seule et je tiens mes délais.',
      },
      {
        name: 'Travail en équipe',
        tier: 2,
        levelLabel: 'Bases',
        description: 'J’ai fait ma part dans des travaux de groupe, avec une personne qui coordonnait.',
      },
    ],
  },
  {
    id: 'numerique',
    title: 'Outils numériques',
    description: 'Outils pratiqués en auto-formation depuis juillet 2023 pour gagner du temps sur les tâches courantes.',
    skills: [
      {
        name: 'Word, Excel et Canva',
        tier: 3,
        levelLabel: 'À l’aise',
        description:
          'Seule : formules (SOMME, SI, RECHERCHEV), tableaux croisés dynamiques, graphiques, couleurs automatiques selon les valeurs, documents Word structurés (titres, sommaire), affiches et publications Canva.',
      },
      {
        name: 'PowerPoint',
        tier: 2,
        levelLabel: 'Bases',
        description: 'Présentations simples.',
      },
      {
        name: 'Automatisation (Zapier, n8n, Make, API)',
        tier: 2,
        levelLabel: 'Bases',
        description:
          'Connexion de plusieurs applications entre elles avec des webhooks et des clés API, avec Zapier, n8n ou Make. Appris avec des tutoriels et l’aide de l’IA.',
      },
      {
        name: 'Formulaires et tableaux en ligne (Google Forms, Google Sheets, Tally)',
        tier: 2,
        levelLabel: 'Bases',
        description: 'Création de formulaires et de tableaux en ligne.',
      },
      {
        name: 'Emails professionnels et email marketing',
        tier: 2,
        levelLabel: 'Bases',
        description: 'Rédaction d’emails apprise pendant une formation en email marketing.',
      },
      {
        name: 'Publicité en ligne (Facebook Ads)',
        tier: 2,
        levelLabel: 'Bases',
        description:
          'Une campagne de 3 jours pour un projet de vente de produits digitaux, en Afrique francophone : j’ai créé les vidéos et les affiches, choisi le public et suivi les résultats. Sans résultat concluant. C’est un domaine où j’apprends. TikTok Ads : appris en vidéo, pas encore pratiqué.',
      },
      {
        name: 'Création de pages et d’applications web',
        tier: 3,
        levelLabel: 'À l’aise',
        description:
          'Je crée des pages et des applications web qui fonctionnent, en m’appuyant sur des outils modernes, dont l’IA. Exemple en ligne : https://menuafrica.pages.dev/',
      },
    ],
  },
  {
    id: 'langues',
    title: 'Langues',
    description: 'Formation suivie, niveau à confirmer par un test.',
    skills: [
      {
        name: 'Anglais',
        tier: 2,
        levelLabel: 'Bases',
        description: 'Formation BYU-Pathway suivie. Niveau sur l’échelle A1 à C2 pas encore évalué.',
      },
    ],
  },
];

export const TODAY_VS_STAGE = {
  today: [
    'Préparer des documents, tableaux et présentations propres sur Word, Excel, PowerPoint et Canva.',
    'Assister sur la saisie, la vérification ou le montage de pièces administratives, sous relecture.',
    'Tenir un petit tableau de suivi d’échéances ou de dossiers (bases).',
    'Tester de petites automatisations (n8n, Zapier) et créer des workflows pour simplifier des tâches simples.',
    'M’exercer à créer, avec l’aide de l’IA, de petites applications web et Android pour des usages simples. Je suis encore en apprentissage.',
  ],
  inStage: [
    'Comprendre comment un dossier est traité de bout en bout : réception, vérification, suivi, archivage, avec la rigueur et les procédures d’une organisation structurée.',
    'Apprendre la relation avec les clients ou les porteurs de projets : bien écouter, expliquer clairement, rester courtois et ferme sur les échéances, les remboursements ou les pièces manquantes.',
    'Pratiquer la comptabilité et le suivi financier sur de vrais dossiers, selon les normes OHADA, y compris le suivi des échéances et du recouvrement.',
    'Découvrir comment une organisation utilise ses outils au quotidien (suivi de dossiers, paiements, communication avec le public) et repérer où je peux faire gagner du temps.',
    'Partir de vrais besoins : transformer une tâche répétitive en petit tableau de suivi, formulaire ou automatisation simple, toujours validé par mon encadrant.',
    'M’initier aux bonnes pratiques de confidentialité et de sécurité des données, car je sais que les dossiers qu’on confie demandent de la discrétion.',
  ],
};

export const DIGITAL_PROJECTS_DATA: ProjectCase[] = [
  {
    id: 'menuafrica-workflow',
    title: 'MenuAfrica : du scan à la commande',
    category: 'automation',
    categoryLabel: 'Automatisation · Workflow',
    badge: 'Projet réel · en développement',
    summary:
      'Plateforme de menus digitaux pour restaurants : QR code, menu multilingue, assistant IA, commande et alerte WhatsApp.',
    workDone:
      'Architecture d’automatisation en 7 étapes (scan QR, menu adaptatif, langue & thème, Bibin AI, sélection, panier, alerte WhatsApp / caisse) et extension avis.',
    honestResult:
      'Projet en développement actif : les étapes socles sont en place, tandis que traduction, assistant IA, commande et paiement en ligne restent en cours ou prévus.',
    stack: ['Next.js', 'React', 'Supabase', 'WhatsApp', 'HubRise'],
    mockupType: 'mobile',
    svgPreview: 'menuafrica-workflow',
    hasWorkflow: true,
    demoUrl: 'https://menuafrica.pages.dev/',
    demoLabel: 'Voir l’exemple en ligne',
    transparencyNote: 'Conçu et construit par moi, en m’appuyant sur des outils modernes, dont l’IA.',
  },
  {
    id: FACEBOOK_ADS_PROJECT.id,
    title: FACEBOOK_ADS_PROJECT.title,
    category: 'ads',
    categoryLabel: FACEBOOK_ADS_PROJECT.category,
    badge: FACEBOOK_ADS_PROJECT.badge,
    summary: FACEBOOK_ADS_PROJECT.description,
    workDone: FACEBOOK_ADS_PROJECT.intro,
    honestResult:
      'Test réalisé en novembre 2025 (2 $ facturés, 1 190 affichages, objectif conversions), sans résultat concluant.',
    stack: FACEBOOK_ADS_PROJECT.tools,
    mockupType: 'mobile',
    hasFacebookAdsDetails: true,
    screenshots: [
      {
        src: FACEBOOK_ADS_PROJECT.cover.src,
        alt: FACEBOOK_ADS_PROJECT.cover.alt,
      },
    ],
  },
  {
    id: 'menuafrica',
    title: 'MenuAfrica — SaaS de menu digital pour restaurateurs',
    category: 'web',
    categoryLabel: 'Web & IA · SaaS',
    badge: 'En développement',
    summary: 'Plateforme SaaS de menu digital encore en cours de développement pour les restaurateurs.',
    workDone: 'Conception de la page d’accueil, de l’interface de connexion restaurateur et de la structure web du projet MenuAfrica.',
    honestResult: 'Projet toujours en cours de développement : les premières interfaces (accueil et connexion) sont fonctionnelles, et les modules métier continuent d’être ajoutés.',
    stack: ['Création web + IA', 'Interface SaaS', 'Cloudflare Pages'],
    mockupType: 'desktop',
    demoUrl: 'https://menuafrica.pages.dev/',
    screenshots: [
      {
        src: '/assets/aistudio/Capture_d__cran_2026-12-04_231850_574d7bfc.png',
        alt: 'Page d’accueil de la plateforme MenuAfrica',
        caption: 'Page d’accueil MenuAfrica',
      },
      {
        src: '/assets/aistudio/Capture_d__cran_2026-12-04_232106_eb57e2cd.png',
        alt: 'Écran de connexion restaurateur MenuAfrica',
        caption: 'Connexion restaurateur (« Bon retour Chef ! »)',
      },
    ],
  },
  {
    id: 'lukolo-finance',
    title: 'Lukolo Finance — Gestion de trésorerie (AEULC)',
    category: 'web',
    categoryLabel: 'Web · Trésorerie associative',
    badge: 'En développement',
    summary:
      'Application web de gestion de trésorerie encore en cours de développement pour l’AEULC (l’association des étudiants de l’ULC, dont je suis le commissaire aux comptes), pour faciliter l’enregistrement et le suivi des recettes et dépenses effectuées.',
    workDone:
      'Conception de l’écran d’accueil et de connexion AEULC, ainsi que du tableau de bord de trésorerie (solde total, entrées, sorties, flux de dépenses, santé budgétaire) et des vues Transactions, Budgets, Rapports, Équipe et Audit.',
    honestResult:
      'Application encore en cours de développement : les écrans d’accueil et du tableau de bord de suivi des recettes et dépenses sont déjà posés et continuent d’être complétés pour l’AEULC.',
    stack: ['Application web', 'Gestion de trésorerie', 'Suivi recettes & dépenses'],
    mockupType: 'desktop',
    screenshots: [
      {
        src: '/assets/aistudio/Capture_d__cran_2026-12-05_174359_1f33e0fb.jpg',
        alt: 'Écran d’accueil et de connexion Lukolo Finance pour l’AEULC',
        caption: 'Accueil & connexion Lukolo Finance (AEULC)',
        objectPosition: 'center',
      },
      {
        src: '/assets/aistudio/Capture_d__cran_2026-12-05_175318_4967e570.jpg',
        alt: 'Tableau de bord de gestion de trésorerie Lukolo Finance',
        caption: 'Tableau de bord (solde total, entrées, sorties)',
      },
    ],
  },
  {
    id: 'antigravity-tracker',
    title: 'Antigravity Tracker — Gestion centralisée de quotas',
    category: 'web',
    categoryLabel: 'Web · Suivi de quotas',
    badge: 'Projet réel',
    summary:
      'Application web de gestion centralisée des quotas de différentes plateformes pour suivre la disponibilité et les renouvellements en temps réel.',
    workDone:
      'Conception de l’écran d’accueil et de connexion, ainsi que du tableau de bord de suivi des quotas (vue d’ensemble, taux de disponibilité, groupes épuisés et tableau récapitulatif).',
    honestResult:
      'Application web fonctionnelle avec interface d’authentification, jauge de capacité globale et tableau de suivi des quotas synchronisé.',
    stack: ['Application web', 'Suivi de quotas', 'Firestore'],
    mockupType: 'desktop',
    screenshots: [
      {
        src: '/assets/aistudio/Capture_d__cran_2026-12-05_165346_0c3193b5.jpg',
        alt: 'Écran d’accueil et de connexion Antigravity Tracker',
        caption: 'Accueil & connexion Antigravity Tracker',
        objectPosition: 'center',
      },
      {
        src: '/assets/aistudio/Capture_d__cran_2026-12-06_021638_c25923d1.jpg',
        alt: 'Tableau de bord de gestion centralisée des quotas Antigravity Tracker',
        caption: 'Vue d’ensemble & suivi des quotas (32/32 disponibles)',
      },
    ],
  },
];

export const SERVICES_DATA: ServiceOffering[] = [
  {
    id: 'service-bureautique',
    title: 'Mise en forme Excel, Word, PowerPoint ou visuels Canva',
    description: 'Tableaux propres, présentations lisibles ou petits supports visuels simples.',
    tag: 'À l’aise',
  },
  {
    id: 'service-automation',
    title: 'Petite automatisation de tâches (n8n / Zapier)',
    description: 'Liaison simple entre un formulaire et une alerte e-mail ou message.',
    tag: 'Bases',
  },
  {
    id: 'service-web',
    title: 'Page web simple avec l’aide de l’IA',
    description: 'Prototype léger pour présenter une activité locale sur mobile.',
    tag: 'Bases',
  },
  {
    id: 'service-ads',
    title: 'Lancement basique de publicités (Facebook / TikTok Ads)',
    description: 'Aide technique de premier niveau sur les réglages de base, en toute transparence sur mon niveau débutant.',
    tag: 'Bases',
  },
];

export const SAMPLE_INVOICES_DEMO = [
  {
    id: 'EX-01',
    client: 'Client exemple A',
    amount: 1450000,
    paidAmount: 1450000,
    dueDate: '2026-10-05',
    status: 'paid' as const,
  },
  {
    id: 'EX-02',
    client: 'Client exemple B',
    amount: 850000,
    paidAmount: 350000,
    dueDate: '2026-10-25',
    status: 'overdue' as const,
  },
  {
    id: 'EX-03',
    client: 'Client exemple C',
    amount: 600000,
    paidAmount: 0,
    dueDate: '2026-11-08',
    status: 'overdue' as const,
  },
  {
    id: 'EX-04',
    client: 'Client exemple D',
    amount: 1200000,
    paidAmount: 200000,
    dueDate: '2026-09-20',
    status: 'overdue' as const,
  },
  {
    id: 'EX-05',
    client: 'Client exemple E',
    amount: 950000,
    paidAmount: 950000,
    dueDate: '2026-11-01',
    status: 'paid' as const,
  },
];
