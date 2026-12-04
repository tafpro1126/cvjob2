import express, { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { PERSONAL_INFO } from './src/data/portfolioData.ts';
import {
  buildContactMessage,
  ContactChannel,
  DIGITAL_CONTACT_TOPICS,
  STAGE_CONTACT_TOPICS,
} from './src/utils/contactMessages.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '20mb' }));

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const MARION_SYSTEM_PROMPT = `Tu es l'assistant virtuel et ambassadeur IA de Marion Moun.
Marion Moun est titulaire d'une Licence Professionnelle en Administration des Entreprises (LPAE) obtenue à l'ESGAE (École Supérieure de Gestion et d'Administration des Entreprises) à Brazzaville, Congo, précédée d'un Tronc Commun en Gestion à l'ULC (Université Libre du Congo) et d'un Bac D au lycée Sébastien Mafouta.
Il a suivi une Masterclass spécialisée en "Recouvrement de créances & Gestion des impayés" en mai 2026.
Expériences clés :
- Projet Comptable Professionnel Académique (DAS 1 & DAS 2) chez Emeraude sous la direction de M. Yves Miatoko, Expert-Comptable.
- Consultant indépendant en Web, E-commerce et Digitalisation.
- Agent de surface BEM Service / GFAC (août 2026) et stage serveur chez Good Vibes.
- Titulaire du permis de conduire catégorie B (formation Bling Auto-école).

OBJECTIF PRIORITAIRE :
Marion recherche un stage pratique et opérationnel dans les métiers de la gestion d'entreprise :
1. COMMERCE (prospection, relation client, négociation, plan d'action commercial)
2. COMPTABILITÉ (opérations courantes, déclarations fiscales, suivi de trésorerie, DAS 1/2)
3. RECOUVREMENT (balance âgée, plan de relance J+3 à J+35, négociations amiables, réduction du DSO)
4. MANAGEMENT (coordination d'équipe, optimisation de processus, rigueur)

ATOUT DIFFÉRENCIANT :
Sa double compétence en transformation digitale : il sait créer des tableaux de bord automatisés, maîtriser Google Workspace (Sheets, Forms, Drive), automatiser la facturation et piloter des campagnes digitales.

COORDONNÉES DE MARION :
- Email : glory3marrion71@gmail.com
- Téléphone & WhatsApp : +242 06 406 50 70 / +242 06 113 38 15
- Localisation : Brazzaville (arr8 Madibou / Mansimou), Congo.

CONSIGNES DE RÉPONSE :
Sois courtois, percutant, structuré, chaleureux et orienté solution. Mets en avant sa motivation, sa rigueur et sa capacité à apporter de la valeur dès la première semaine. Réponds toujours en français.`;

// Endpoint 1: Gemini Chatbot
app.post('/api/gemini/chat', async (req: Request, res: Response) => {
  try {
    const { messages, userMessage } = req.body;
    if (!userMessage && (!messages || messages.length === 0)) {
      return res.status(400).json({ error: 'Message requis' });
    }

    // Build contents array for multi-turn history
    const contents: any[] = [];
    if (Array.isArray(messages)) {
      for (const msg of messages) {
        contents.push({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text || msg.content }],
        });
      }
    }
    if (userMessage) {
      contents.push({
        role: 'user',
        parts: [{ text: userMessage }],
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents,
      config: {
        systemInstruction: MARION_SYSTEM_PROMPT,
      },
    });

    const reply = response.text || "Je suis à votre disposition pour toute information sur le profil de Marion Moun.";
    return res.json({ reply });
  } catch (error: any) {
    console.error('Erreur API Gemini Chat:', error);
    return res.status(500).json({
      error: 'Erreur lors de la génération de réponse IA',
      details: error.message || String(error),
    });
  }
});

// Endpoint 2: Document / Invoice Scanner & Recovery Assistant
app.post('/api/gemini/analyze-document', async (req: Request, res: Response) => {
  try {
    const { imageBase64, mimeType = 'image/png', additionalNotes } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: 'Image requise pour l\'analyse' });
    }

    // Clean base64 string if it contains data URI prefix
    const base64Data = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');

    const promptText = `Tu es un expert en analyse de documents financiers et recouvrement de créances.
Analyse cette facture ou ce document commercial / comptable.
${additionalNotes ? `Note contextuelle : ${additionalNotes}` : ''}

Fournis une analyse structurée au format JSON STRICT suivant :
{
  "documentType": "Facture" ou "Bon de commande" ou "Reçu" ou "Relevé de compte",
  "clientName": "Nom du client/débiteur détecté",
  "invoiceNumber": "Numéro de document ou Inconnu",
  "amount": "Montant total détecté avec devise (ex: 750 000 FCFA)",
  "dueDate": "Date d'échéance détectée ou estimée",
  "delayAssessment": "Évaluation du retard ou statut",
  "riskLevel": "Faible" ou "Modéré" ou "Élevé" ou "Critique",
  "keyObservations": ["Observation 1", "Observation 2", "Observation 3"],
  "recommendedAction": "Action recommandée selon le protocole de relance (J+3, J+10, J+20 ou J+35)",
  "draftRelanceLetter": "Proposition concrète d'un court message de relance courtois et ferme prêt à envoyer par WhatsApp ou Email"
}`;

    const imagePart = {
      inlineData: {
        mimeType: mimeType || 'image/png',
        data: base64Data,
      },
    };

    const textPart = {
      text: promptText,
    };

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: 'application/json',
      },
    });

    const rawText = response.text || '{}';
    let parsedData = {};
    try {
      parsedData = JSON.parse(rawText);
    } catch {
      parsedData = { rawText };
    }

    return res.json({ result: parsedData });
  } catch (error: any) {
    console.error('Erreur API Gemini Analyze Document:', error);
    return res.status(500).json({
      error: 'Erreur lors de l\'analyse du document',
      details: error.message || String(error),
    });
  }
});

// Endpoint 3: Dynamic Projects List (Google Sheets Connector Ready)
app.get('/api/projects', (_req: Request, res: Response) => {
  // Pre-configured projects with structure ready for external Google Sheets Sync
  const projects = [
    {
      id: 'telecom-billing',
      title: 'Système de Facturation & Recouvrement Télécom',
      category: 'gestion',
      categoryLabel: 'Gestion & Recouvrement',
      badge: 'Cas Réel / Pro',
      summary: 'Plateforme web automatisant l’émission de factures récurrentes, le calcul d’intérêts de retard et les relances multi-canaux (SMS / Email / WhatsApp).',
      problem: 'Une entreprise locale de sous-traitance télécom gérait plus de 120 clients sur des fichiers Excel dispersés, provoquant 45 jours de retard moyen de paiement et des erreurs de facturation répétées.',
      solution: 'Conception d’une application web centralisée avec génération instantanée de factures PDF, balance âgée automatisée et déclenchement programmé des rappels selon l’échéancier.',
      stack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'API SMS', 'PDF Kit'],
      results: [
        '-45% de temps passé sur la gestion administrative mensuelle',
        '+32% d’encaissements sous 30 jours dès le deuxième mois',
        '0 facture égarée ou oubliée'
      ],
      mockupType: 'desktop',
      demoUrl: '#',
      featured: true,
    },
    {
      id: 'student-association',
      title: 'Plateforme de Gestion des Étudiants & Cotisations',
      category: 'web',
      categoryLabel: 'Application Web',
      badge: 'Projet Académique & Vie de Campus',
      summary: 'Portail associatif complet permettant l’enrôlement des étudiants, le paiement sécurisé des cotisations (simulation Mobile Money) et la publication des actualités.',
      problem: 'Gestion manuelle des listes d’adhérents sur cahiers physiques, pertes d’informations et litiges lors des assemblées générales quant à l’état financier de l’association.',
      solution: 'Développement d’une interface responsive avec tableau de bord trésorier en temps réel, reçus numériques automatiques et annuaire sécurisé.',
      stack: ['Next.js / React', 'Tailwind CSS', 'Supabase', 'Mobile Money Gateway', 'Export Excel'],
      results: [
        'Plus de 450 étudiants enregistrés en 2 semaines',
        'Transparence financière totale certifiée par les délégués',
        'Accès mobile 100% fluide sur smartphones'
      ],
      mockupType: 'mobile',
      demoUrl: '#',
      featured: true,
    },
    {
      id: 'ecommerce-ads',
      title: 'Boutique E-commerce & Campagnes Facebook Ads',
      category: 'ecommerce',
      categoryLabel: 'E-commerce & Ads',
      badge: 'Prestation Client',
      summary: 'Création d’un site de vente en ligne couplé à une stratégie de publicité ciblée sur Facebook & Instagram pour le marché de Brazzaville.',
      problem: 'Un commerçant local peinait à convertir ses publications sur Facebook en ventes fermes en raison de l’absence de catalogue clair et d’un processus de commande chaotique.',
      solution: 'Mise en place d’une boutique rapide adaptée aux connexions mobiles africaines, tunnel d’achat direct vers WhatsApp et campagnes publicitaires locales ciblées.',
      stack: ['WordPress / WooCommerce', 'Meta Pixel', 'Facebook Ads Manager', 'WhatsApp API'],
      results: [
        'ROAS (Retour sur investissement publicitaire) de x3.8',
        '+120 commandes validées dès le premier mois de lancement',
        'Panier moyen augmenté de 25%'
      ],
      mockupType: 'mobile',
      demoUrl: '#',
      featured: true,
    },
    {
      id: 'treasury-dashboard',
      title: 'Tableau de Bord de Trésorerie & Google Workspace',
      category: 'automation',
      categoryLabel: 'Automatisation & Data',
      badge: 'Outil de Gestion',
      summary: 'Système d’automatisation reliant Google Forms, Google Sheets et Looker Studio pour le suivi en temps réel de la trésorerie et des dépenses d’exploitation.',
      problem: 'Le chef d’entreprise n’avait aucune visibilité journalière sur le solde disponible et découvrait les découverts bancaires en fin de mois.',
      solution: 'Formulaire mobile de saisie des décaissements / encaissements, script Google Apps de calcul de balance et tableau de bord visuel instantané.',
      stack: ['Google Sheets API', 'Google Forms', 'Looker Studio', 'Apps Script'],
      results: [
        'Clôture comptable journalière en 5 minutes au lieu de 40 minutes',
        'Anticipation des tensions de trésorerie à 15 jours',
        'Tableau consultable en 1 clic sur téléphone'
      ],
      mockupType: 'desktop',
      demoUrl: '#',
      featured: true,
    }
  ];

  res.json({
    status: 'success',
    syncedAt: new Date().toISOString(),
    source: 'local_ready_for_sheets_sync',
    data: projects,
  });
});

interface ContactSubmissionRecord {
  id: string;
  createdAt: string;
  origin: 'stage' | 'digital';
  channel: ContactChannel;
  subject: string;
  senderName: string;
  dispatchedVia: string[];
}

const MAX_CONTACT_RECORDS = 100;
const contactSubmissions: ContactSubmissionRecord[] = [];

function sanitizeContactText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

// Endpoint 4: Contextual WhatsApp & Email templates by origin (Profil & Stage vs Digital Web)
app.get('/api/contact/templates', (_req: Request, res: Response) => {
  res.json({
    status: 'success',
    origins: {
      stage: {
        label: 'Profil & Stage',
        topics: STAGE_CONTACT_TOPICS,
        sample: buildContactMessage({ origin: 'stage' }),
      },
      digital: {
        label: 'Digital Web',
        topics: DIGITAL_CONTACT_TOPICS,
        sample: buildContactMessage({ origin: 'digital' }),
      },
    },
    channels: {
      whatsappPhone: PERSONAL_INFO.phone1,
      email: PERSONAL_INFO.email,
      emailRelayConfigured: Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_FROM_EMAIL),
      webhookConfigured: Boolean(process.env.CONTACT_WEBHOOK_URL),
    },
  });
});

// Endpoint 5: Process & optionally dispatch contact / follow-up requests
app.post('/api/contact', async (req: Request, res: Response) => {
  try {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const rawOrigin = body.origin;
    if (rawOrigin !== 'stage' && rawOrigin !== 'digital') {
      return res.status(400).json({
        error: 'Origine invalide. Valeurs attendues : "stage" ou "digital".',
      });
    }

    const rawChannel = body.channel === undefined ? 'direct' : body.channel;
    if (rawChannel !== 'whatsapp' && rawChannel !== 'email' && rawChannel !== 'direct') {
      return res.status(400).json({
        error: 'Canal invalide. Valeurs attendues : "whatsapp", "email" ou "direct".',
      });
    }

    const senderName = sanitizeContactText(body.senderName, 120);
    const senderContact = sanitizeContactText(body.senderContact, 160);
    const topic = sanitizeContactText(body.topic, 160);
    const service = sanitizeContactText(body.service, 160);
    const delay = sanitizeContactText(body.delay, 80);
    const projectTitle = sanitizeContactText(body.projectTitle, 160);
    const message = sanitizeContactText(body.message, 2000);
    const requireContact = body.requireContact === true;

    if ((rawChannel === 'direct' || requireContact) && (!senderName || !senderContact)) {
      return res.status(400).json({
        error: 'Merci d’indiquer votre nom et un moyen de vous répondre (téléphone, WhatsApp ou e-mail).',
      });
    }

    const built = buildContactMessage({
      origin: rawOrigin,
      channel: rawChannel,
      senderName,
      senderContact,
      topic,
      service,
      delay,
      projectTitle,
      message,
    });

    const id = `cnt_${crypto.randomUUID().slice(0, 8)}`;
    const createdAt = new Date().toISOString();
    const dispatchedVia: string[] = ['recorded'];

    // Optional real email dispatch via Resend REST API when configured
    if (process.env.RESEND_API_KEY && process.env.CONTACT_FROM_EMAIL) {
      try {
        const resendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: process.env.CONTACT_FROM_EMAIL,
            to: [process.env.CONTACT_TO_EMAIL || PERSONAL_INFO.email],
            subject: built.subject,
            text: built.body,
          }),
          signal: AbortSignal.timeout(5000),
        });
        if (resendRes.ok) {
          dispatchedVia.push('resend_email');
        }
      } catch (relayErr) {
        console.warn('Relais e-mail Resend indisponible:', relayErr);
      }
    }

    // Optional webhook automation relay (n8n, Zapier, Make) when configured
    if (process.env.CONTACT_WEBHOOK_URL) {
      try {
        const webhookRes = await fetch(process.env.CONTACT_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id,
            createdAt,
            origin: built.origin,
            originLabel: built.originLabel,
            channel: rawChannel,
            senderName,
            senderContact,
            subject: built.subject,
            message: built.body,
            whatsappUrl: built.whatsappUrl,
            mailtoUrl: built.mailtoUrl,
          }),
          signal: AbortSignal.timeout(5000),
        });
        if (webhookRes.ok) {
          dispatchedVia.push('webhook');
        }
      } catch (webhookErr) {
        console.warn('Relais webhook contact indisponible:', webhookErr);
      }
    }

    if (contactSubmissions.length >= MAX_CONTACT_RECORDS) {
      contactSubmissions.shift();
    }
    contactSubmissions.push({
      id,
      createdAt,
      origin: built.origin,
      channel: rawChannel,
      subject: built.subject,
      senderName: senderName || 'Non précisé',
      dispatchedVia,
    });

    return res.status(201).json({
      ok: true,
      id,
      createdAt,
      origin: built.origin,
      originLabel: built.originLabel,
      channel: rawChannel,
      subject: built.subject,
      message: built.body,
      whatsappUrl: built.whatsappUrl,
      mailtoUrl: built.mailtoUrl,
      dispatchedVia,
    });
  } catch (error) {
    console.error('Erreur endpoint /api/contact:', error);
    return res.status(500).json({
      error: 'Impossible de traiter votre demande de contact pour le moment.',
    });
  }
});


// Setup Vite middlewares for development or serve dist in production
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portail Portfolio Marion Moun en ligne sur http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Échec démarrage serveur:', err);
  process.exit(1);
});
