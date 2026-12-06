export interface FacebookAdsFigure {
  value: string;
  label: string;
}

export interface FacebookAdsProof {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

export interface FacebookAdsProjectData {
  id: 'projet-2';
  category: string;
  badge: 'Projet réel';
  title: string;
  description: string;
  tools: string[];
  cover: {
    src: string;
    alt: string;
  };
  detailTitle: string;
  intro: string;
  figures: FacebookAdsFigure[];
  proofs: FacebookAdsProof[];
  learned: string | null;
  privacyNote: string;
}

export const FACEBOOK_ADS_PROJECT: FacebookAdsProjectData = {
  id: 'projet-2',
  category: 'Publicité en ligne',
  badge: 'Projet réel',
  title: 'Projet 2 : première campagne Facebook Ads',
  description:
    'Paramétrage d’une première campagne Facebook Ads avec visuels préparés sur Canva dans le cadre de mon auto-formation.',
  tools: ['Facebook Ads', 'Canva', 'TikTok Ads (bases)'],
  cover: {
    src: '/assets/aistudio/Capture_d__cran_2026-12-04_233106_c079962c.png',
    alt: 'Email de Meta : votre annonce a été approuvée, le 15 novembre 2025',
  },
  detailTitle: 'Première campagne Facebook Ads : ce que je retiens',
  intro:
    'Test réalisé en novembre 2025 pour apprendre le paramétrage d’une campagne : objectif, budget, visuels et suivi des chiffres. Résultat non concluant : c’est un domaine où j’apprends.',
  figures: [
    {
      value: '2 $',
      label: 'facturés (reçu du 1er nov. 2025)',
    },
    {
      value: '1 190',
      label: 'affichages',
    },
    {
      value: 'Conversions',
      label: 'objectif de la campagne',
    },
  ],
  proofs: [
    {
      src: '/assets/aistudio/Capture_d__cran_2026-12-04_233106_c079962c.png',
      alt: 'Email de Meta : votre annonce a été approuvée, le 15 novembre 2025',
      caption: 'Annonce approuvée par Meta, le 15 novembre 2025.',
      width: 1920,
      height: 926,
    },
    {
      src: '/assets/aistudio/Capture_d__cran_2026-12-05_183122_97ba85e4.jpg',
      alt: 'Reçu Meta du 1er novembre 2025, 2 dollars facturés',
      caption: 'Reçu Meta : 2 $ facturés le 1er novembre 2025.',
      width: 1536,
      height: 750,
    },
    {
      src: '/assets/aistudio/Capture_d__cran_2026-12-05_183147_1a0ef639.jpg',
      alt: 'Détail du reçu : campagne de test, objectif conversions, 1 190 affichages',
      caption: 'Détail du reçu : campagne de test, 1 190 affichages.',
      width: 1532,
      height: 682,
    },
  ],
  learned: null,
  privacyNote:
    'Les informations personnelles (identifiants, adresse de paiement) et le nom du produit promu ont été masqués sur les captures.',
};

export function hasLearnedReflection(project: FacebookAdsProjectData): boolean {
  return typeof project.learned === 'string' && project.learned.trim().length > 0;
}
