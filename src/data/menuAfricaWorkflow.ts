export type WorkflowStatus = 'FONCTIONNEL' | 'EN COURS' | 'PRÉVU';

export type TransversalLayerId = 'bibin-ai' | 'donnees' | 'securite';

export type OrderProgressStage = 'Parcourir' | 'Sélection' | 'Panier' | 'Commande' | 'Avis';

export interface WorkflowStatusNote {
  label: string;
  statut: WorkflowStatus;
}

export interface MenuAfricaWorkflowStep {
  id: string;
  numero: number;
  titre: string;
  statut: WorkflowStatus;
  statutComplement?: WorkflowStatusNote;
  chip: string;
  vueClient: string;
  automatisation: string;
  technologies: string[];
  couches: TransversalLayerId[];
  etapeProgression: OrderProgressStage;
  iconKey: 'qr' | 'menu' | 'globe' | 'sparkles' | 'dish' | 'cart' | 'bell' | 'star';
}

export interface TransversalLayer {
  id: TransversalLayerId;
  titre: string;
  resume: string;
  etapesLiees: string[];
}

export interface StatusLegendItem {
  statut: WorkflowStatus;
  description: string;
}

export const MENUAFRICA_WORKFLOW_META = {
  titre: 'MenuAfrica : le client scanne, le reste s’automatise',
  sousTitre:
    'Du scan sur la table jusqu’à l’alerte WhatsApp en cuisine : objectif de conception, commander 2 à 3 plats en 2 à 3 minutes, sans appli ni compte.',
  mentionTransparence: 'Conçu et construit par moi, en m’appuyant sur des outils modernes, dont l’IA.',
  exempleUrl: 'https://menuafrica.pages.dev/',
  exempleLabel: 'Voir l’exemple en ligne',
  progressionCommande: ['Parcourir', 'Sélection', 'Panier', 'Commande'] as const,
};

export const WORKFLOW_STATUS_LEGEND: StatusLegendItem[] = [
  {
    statut: 'FONCTIONNEL',
    description: 'Déjà en place dans la plateforme',
  },
  {
    statut: 'EN COURS',
    description: 'En cours d’implémentation ou d’affinage',
  },
  {
    statut: 'PRÉVU',
    description: 'Sur la feuille de route, pas encore actif',
  },
];

export const MENUAFRICA_STEPS: MenuAfricaWorkflowStep[] = [
  {
    id: 'etape-1',
    numero: 1,
    titre: 'Scan du QR code',
    statut: 'FONCTIONNEL',
    statutComplement: {
      label: 'Liens courts sécurisés',
      statut: 'EN COURS',
    },
    chip: 'Lien court → menu identifié',
    vueClient:
      'Le client scanne le QR posé sur la table avec l’appareil photo de son téléphone : aucune application à installer, aucun compte à créer.',
    automatisation:
      'Le QR contient un lien court opaque (ex. /q/Kx7mP2nR) qui ne révèle pas le nom du restaurant. Le serveur retrouve restaurant, menu et numéro de table, compte le scan, ouvre une session de 2 h, puis redirige. Un code invalide n’affiche rien et une limitation de débit bloque les robots. Le QR imprimé ne change jamais, même quand la carte évolue ; un code abîmé se désactive sans toucher au reste.',
    technologies: ['Next.js', 'Liens courts opaques', 'Session 2 h', 'Limitation de débit'],
    couches: ['donnees', 'securite'],
    etapeProgression: 'Parcourir',
    iconKey: 'qr',
  },
  {
    id: 'etape-2',
    numero: 2,
    titre: 'Ouverture du menu',
    statut: 'FONCTIONNEL',
    statutComplement: {
      label: 'Rafraîchissement à la demande',
      statut: 'EN COURS',
    },
    chip: 'Thème du resto appliqué',
    vueClient:
      'Le menu s’ouvre aux couleurs du restaurant (couverture, logo, slogan, réseaux sociaux), adapté à l’écran (mobile en priorité avec boutons accessibles au pouce, tablette et PC).',
    automatisation:
      'Chargement côté serveur des données (restaurant, catégories, plats) ; identité visuelle appliquée automatiquement ; seule la mise en page de l’écran détecté est montée et les blocs vides sont omis. Un prix modifié ou un plat « épuisé » par le restaurateur apparaît tout de suite, sans réimpression.',
    technologies: ['Next.js (App Router)', 'React 19', 'Supabase'],
    couches: [],
    etapeProgression: 'Parcourir',
    iconKey: 'menu',
  },
  {
    id: 'etape-3',
    numero: 3,
    titre: 'Langue et thème',
    statut: 'EN COURS',
    chip: 'Traduction à la volée',
    vueClient:
      'Un tap sur le globe pour lire le menu dans sa langue ; bascule clair/sombre discrète. 4 langues confirmées (français, anglais, arabe, chinois) et +3 à venir (7 prévues).',
    automatisation:
      'Noms et descriptions traduits à la volée par le moteur de traduction maison (fonction serveur + IA, clés jamais exposées au navigateur) et mis en cache ; mise en page inversée pour l’arabe ; prix jamais traduits ; thème mémorisé et aligné sur la préférence du téléphone.',
    technologies: ['Fonction serveur + IA', 'Cache de traduction', 'RTL (arabe)', '4 langues +3 à venir'],
    couches: ['bibin-ai', 'securite'],
    etapeProgression: 'Parcourir',
    iconKey: 'globe',
  },
  {
    id: 'etape-4',
    numero: 4,
    titre: 'Découverte et aide IA',
    statut: 'FONCTIONNEL',
    statutComplement: {
      label: 'Assistant Bibin AI',
      statut: 'EN COURS',
    },
    chip: 'Assistant IA contextuel',
    vueClient:
      'Catégories collantes avec repère de position, recherche instantanée, tri (défaut, populaires, prix croissant/décroissant), grandes photos et plats épuisés signalés. Un bouton étincelle ouvre Bibin AI.',
    automatisation:
      'Filtrage en temps réel et disponibilité lue en base. Bibin AI ne connaît que la carte de CE restaurant et répond dans la langue du client : aide au choix (« sans piment », « végétarien »), allergènes, accords plat + boisson ou dessert, avec des suggestions pertinentes, jamais intrusives, et sans prise de commande.',
    technologies: ['React', 'Supabase', 'Bibin AI (contextuel)', 'Recherche & tri temps réel'],
    couches: ['bibin-ai'],
    etapeProgression: 'Parcourir',
    iconKey: 'sparkles',
  },
  {
    id: 'etape-5',
    numero: 5,
    titre: 'Choix d’un plat',
    statut: 'EN COURS',
    chip: 'Compteurs vues / j’aime',
    vueClient:
      'Le client ouvre la fiche du plat (photo, description, prix) et accède aux actions rapides : vues, j’aime, avis, partage d’un lien direct vers ce plat.',
    automatisation:
      'Machine à états intégrée : le produit affiche lui-même la progression « Parcourir → Sélection → Panier → Commande ». Les compteurs de vues et de j’aime sont mis à jour et un lien de partage direct est généré.',
    technologies: ['Machine à états UI', 'Compteurs vues / j’aime', 'Lien de partage direct'],
    couches: ['bibin-ai', 'donnees'],
    etapeProgression: 'Sélection',
    iconKey: 'dish',
  },
  {
    id: 'etape-6',
    numero: 6,
    titre: 'Panier',
    statut: 'FONCTIONNEL',
    statutComplement: {
      label: 'Expiration automatique (2 h)',
      statut: 'EN COURS',
    },
    chip: 'Panier auto-expirant (2 h)',
    vueClient:
      'Panier toujours à portée du pouce (tiroir en bas sur mobile, volet latéral sur tablette, colonne fixe sur PC) avec ajustement des quantités et calcul du total.',
    automatisation:
      'Panier conservé localement (survit à un rechargement), prolongé à chaque action, puis vidé automatiquement après 2 h d’inactivité ou lors d’un nouveau scan. Toujours sans compte client.',
    technologies: ['Stockage local persistant', 'Expiration auto 2 h', 'Layout mobile / tablette / PC'],
    couches: ['bibin-ai', 'donnees'],
    etapeProgression: 'Panier',
    iconKey: 'cart',
  },
  {
    id: 'etape-7',
    numero: 7,
    titre: 'Appel serveur et commande',
    statut: 'EN COURS',
    statutComplement: {
      label: 'Paiement en ligne',
      statut: 'PRÉVU',
    },
    chip: 'Alerte équipe WhatsApp / caisse',
    vueClient:
      'Trois gestes directs : demander de l’aide, demander l’addition ou envoyer la commande. Le suivi de progression passe à « Commande ». Paiement à table pour l’instant.',
    automatisation:
      'Chaque geste crée un événement (numéro de table, heure) puis alerte l’équipe : message WhatsApp avec le récapitulatif du panier, et envoi optionnel vers la caisse via HubRise. L’encaissement en ligne (Stripe Connect) est prévu sur la feuille de route.',
    technologies: ['WhatsApp', 'HubRise (caisse)', 'Stripe Connect (PRÉVU)', 'Événements temps réel'],
    couches: ['donnees', 'securite'],
    etapeProgression: 'Commande',
    iconKey: 'bell',
  },
];

export const MENUAFRICA_EXTENSION: MenuAfricaWorkflowStep = {
  id: 'extension-avis',
  numero: 8,
  titre: 'Après la commande : avis et boucle d’amélioration',
  statut: 'EN COURS',
  chip: 'Insights IA et rapports',
  vueClient: 'Après le repas, le client peut laisser une note et un commentaire sur son expérience.',
  automatisation:
    'Bibin AI analyse les avis (tonalité, thèmes récurrents) et propose des actions et brouillons de réponse : alertes instantanées, rapport hebdomadaire (le lundi) et bilan mensuel. Le tableau de bord suit vues, j’aime et temps passé par plat (données d’exemple uniquement). Le restaurateur ajuste sa carte et le client suivant voit le changement immédiatement : la boucle est fermée.',
  technologies: ['Bibin AI (analyse avis)', 'Rapports hebdo & mensuels', 'Tableau de bord restaurateur'],
  couches: ['bibin-ai', 'donnees'],
  etapeProgression: 'Avis',
  iconKey: 'star',
};

export const MENUAFRICA_LAYERS: TransversalLayer[] = [
  {
    id: 'bibin-ai',
    titre: 'Bibin AI, assistant et conversion',
    resume: 'Traduction, recommandations contextuelles sur la carte, mise en valeur des plats et analyse des avis.',
    etapesLiees: ['etape-3', 'etape-4', 'etape-5', 'etape-6', 'extension-avis'],
  },
  {
    id: 'donnees',
    titre: 'Données : événements capturés',
    resume: 'Scan, vue, clic, ajout au panier, commande et avis enregistrés pour orienter les décisions du restaurateur.',
    etapesLiees: ['etape-1', 'etape-5', 'etape-6', 'etape-7', 'extension-avis'],
  },
  {
    id: 'securite',
    titre: 'Sécurité et fiabilité',
    resume: 'Liens courts opaques, limitation de débit, session de 2 h et clés IA conservées côté serveur uniquement.',
    etapesLiees: ['etape-1', 'etape-3', 'etape-7'],
  },
];

export function getAllWorkflowSteps(includeExtension = true): MenuAfricaWorkflowStep[] {
  return includeExtension ? [...MENUAFRICA_STEPS, MENUAFRICA_EXTENSION] : MENUAFRICA_STEPS;
}

export function getStepById(stepId: string): MenuAfricaWorkflowStep | undefined {
  if (stepId === MENUAFRICA_EXTENSION.id) return MENUAFRICA_EXTENSION;
  return MENUAFRICA_STEPS.find((step) => step.id === stepId);
}

export function isStepLinkedToLayer(stepId: string, layerId: TransversalLayerId | null): boolean {
  if (!layerId) return false;
  const layer = MENUAFRICA_LAYERS.find((item) => item.id === layerId);
  return layer ? layer.etapesLiees.includes(stepId) : false;
}

export function getNextStepId(currentStepId: string, direction: 1 | -1): string {
  const index = MENUAFRICA_STEPS.findIndex((s) => s.id === currentStepId);
  if (index === -1) return MENUAFRICA_STEPS[0].id;
  const nextIndex = (index + direction + MENUAFRICA_STEPS.length) % MENUAFRICA_STEPS.length;
  return MENUAFRICA_STEPS[nextIndex].id;
}
