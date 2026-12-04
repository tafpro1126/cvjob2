import { useEffect, useRef, useState } from 'react';
import { PERSONAL_INFO } from '../data/portfolioData.ts';
import { ActiveTab } from '../types.ts';
import {
  buildContactMessage,
  buildQuickContactLinks,
  ContactChannel,
  getOriginLabel,
  getTopicsForOrigin,
} from '../utils/contactMessages.ts';
import { Check, ChevronRight, Copy, Mail, MessageCircle, Phone, Send, X } from 'lucide-react';

interface ContactModalProps {
  isOpen: boolean;
  origin: ActiveTab;
  initialProjectTitle?: string;
  onClose: () => void;
}

export function ContactModal({ isOpen, origin, initialProjectTitle, onClose }: ContactModalProps) {
  const topics = getTopicsForOrigin(origin);
  const originLabel = getOriginLabel(origin);

  const [copied, setCopied] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderContact, setSenderContact] = useState('');
  const [topic, setTopic] = useState<string>(topics[0]);
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [sendSuccess, setSendSuccess] = useState('');

  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const nextTopics = getTopicsForOrigin(origin);
    setTopic(origin === 'digital' && initialProjectTitle ? nextTopics[1] : nextTopics[0]);
    setSendError('');
    setSendSuccess('');
  }, [isOpen, origin, initialProjectTitle]);

  useEffect(() => {
    if (!isOpen) return;

    const prevFocused = document.activeElement as HTMLElement | null;
    const container = dialogRef.current;
    if (container) {
      const firstBtn = container.querySelector<HTMLElement>(
        'button, [href], input, textarea, [tabindex]:not([tabindex="-1"])'
      );
      firstBtn?.focus();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && container) {
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button, [href], input, textarea, [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      prevFocused?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    const text = `Marion Moun — Titulaire LPAE (ESGAE)\nTél / WhatsApp : ${PERSONAL_INFO.phone1}\nTél secondaire : ${PERSONAL_INFO.phone2}\nEmail : ${PERSONAL_INFO.email}\nLocalisation : ${PERSONAL_INFO.location}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  const quickLinks = buildQuickContactLinks(origin, initialProjectTitle);
  const builtMessage = buildContactMessage({
    origin,
    senderName,
    senderContact,
    topic,
    projectTitle: origin === 'digital' ? initialProjectTitle : undefined,
    message,
  });

  const recordChannelDispatch = (channel: ContactChannel) => {
    setSendError('');
    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        origin,
        channel,
        senderName,
        senderContact,
        topic,
        projectTitle: origin === 'digital' ? initialProjectTitle : undefined,
        message,
      }),
    }).catch(() => {
      // Ne bloque jamais l’ouverture de WhatsApp ou du client e-mail
    });
  };

  const handleDirectSubmit = async () => {
    if (!senderName.trim() || !senderContact.trim()) {
      setSendError('Merci d’indiquer votre nom et un moyen de vous répondre (téléphone, WhatsApp ou e-mail).');
      setSendSuccess('');
      return;
    }

    setIsSending(true);
    setSendError('');
    setSendSuccess('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin,
          channel: 'direct',
          requireContact: true,
          senderName,
          senderContact,
          topic,
          projectTitle: origin === 'digital' ? initialProjectTitle : undefined,
          message,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setSendError(data?.error || 'Impossible d’enregistrer votre demande pour le moment.');
        return;
      }
      setSendSuccess(
        `Votre demande (${originLabel}) a bien été transmise et enregistrée (réf. ${data.id}). Vous pouvez aussi ouvrir WhatsApp ou votre messagerie ci-dessous.`
      );
    } catch {
      setSendError('Connexion au serveur indisponible. Vous pouvez envoyer directement via WhatsApp ou e-mail.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--hairline)] shadow-2xl p-6 sm:p-8 space-y-6"
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--hairline)]">
          <div>
            <div className="text-[12px] font-medium text-[var(--accent)]">
              Origine : {originLabel}
              {origin === 'digital' && initialProjectTitle ? ` · ${initialProjectTitle}` : ''}
            </div>
            <h2 id="contact-modal-title" className="text-[22px] font-medium text-[var(--ink)] mt-0.5">
              Me contacter
            </h2>
            <p className="text-[14px] text-[var(--muted)] mt-1">
              Marion Moun · <span className="whitespace-nowrap">Brazzaville</span> · Réponse rapide par WhatsApp ou e-mail.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre de contact"
            className="w-9 h-9 rounded-[6px] flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Direct coordinates */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[14px] pb-6 border-b border-[var(--hairline)]">
          <a
            href={quickLinks.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => recordChannelDispatch('whatsapp')}
            className="p-3.5 rounded-[6px] bg-[var(--surface)] hover:bg-[var(--accent-subtle)] transition-colors flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <MessageCircle className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <div>
                <div className="font-medium text-[var(--ink)]">WhatsApp direct</div>
                <div className="text-[13px] text-[var(--muted)] tnum">{PERSONAL_INFO.phone1}</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--subtle)]" />
          </a>

          <a
            href={`tel:${PERSONAL_INFO.phone1.replace(/\s+/g, '')}`}
            className="p-3.5 rounded-[6px] bg-[var(--surface)] hover:bg-[var(--accent-subtle)] transition-colors flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <div>
                <div className="font-medium text-[var(--ink)]">Appel téléphonique</div>
                <div className="text-[13px] text-[var(--muted)] tnum">
                  {PERSONAL_INFO.phone1} / {PERSONAL_INFO.phone2}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--subtle)]" />
          </a>

          <a
            href={quickLinks.mailtoUrl}
            onClick={() => recordChannelDispatch('email')}
            className="p-3.5 rounded-[6px] bg-[var(--surface)] hover:bg-[var(--accent-subtle)] transition-colors flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Mail className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <div className="min-w-0">
                <div className="font-medium text-[var(--ink)]">Courrier électronique</div>
                <div className="text-[13px] text-[var(--muted)] truncate">{PERSONAL_INFO.email}</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--subtle)] shrink-0" />
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="p-3.5 rounded-[6px] bg-[var(--surface)] hover:bg-[var(--accent-subtle)] transition-colors flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div className="flex items-center gap-3">
              {copied ? (
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <Copy className="w-4 h-4 text-[var(--accent)] shrink-0" />
              )}
              <div>
                <div className="font-medium text-[var(--ink)]">
                  {copied ? 'Coordonnées copiées' : 'Copier mes coordonnées'}
                </div>
                <div className="text-[13px] text-[var(--muted)]">Pour votre dossier de recrutement</div>
              </div>
            </div>
          </button>
        </div>

        {/* Message composer */}
        <div className="space-y-4">
          <div className="text-[15px] font-medium text-[var(--ink)]">
            Préparer un message de relance ({originLabel})
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-name" className="block text-[13px] font-medium text-[var(--ink)] mb-1">
                Votre nom
              </label>
              <input
                id="contact-name"
                type="text"
                value={senderName}
                onChange={(e) => {
                  setSenderName(e.target.value);
                  if (sendError) setSendError('');
                }}
                placeholder="Nom et prénom"
                className="w-full h-[44px] px-3.5 rounded-[6px] bg-[var(--surface)] border border-[var(--hairline)] text-[14px] text-[var(--ink)] placeholder:text-[var(--subtle)]"
              />
            </div>

            <div>
              <label htmlFor="contact-reply" className="block text-[13px] font-medium text-[var(--ink)] mb-1">
                Téléphone ou e-mail
              </label>
              <input
                id="contact-reply"
                type="text"
                value={senderContact}
                onChange={(e) => {
                  setSenderContact(e.target.value);
                  if (sendError) setSendError('');
                }}
                placeholder="Pour vous répondre"
                className="w-full h-[44px] px-3.5 rounded-[6px] bg-[var(--surface)] border border-[var(--hairline)] text-[14px] text-[var(--ink)] placeholder:text-[var(--subtle)]"
              />
            </div>

            <div className="sm:col-span-2 space-y-2">
              <div className="text-[13px] font-medium text-[var(--ink)]">Objet de votre message</div>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Objet du message">
                {topics.map((item) => {
                  const selected = topic === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setTopic(item)}
                      className={`h-[40px] px-3.5 rounded-[6px] text-[13px] font-medium cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--hairline)]'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="contact-message" className="block text-[13px] font-medium text-[var(--ink)] mb-1">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  origin === 'digital'
                    ? 'Précisez votre besoin numérique ou le projet à discuter...'
                    : 'Disponibilités pour un entretien de stage ou précisions sur le poste...'
                }
                className="w-full p-3.5 rounded-[6px] bg-[var(--surface)] border border-[var(--hairline)] text-[14px] text-[var(--ink)] placeholder:text-[var(--subtle)] resize-y"
              />
            </div>
          </div>

          {sendError && (
            <p role="alert" className="text-[13px] font-medium text-red-600 dark:text-red-400">
              {sendError}
            </p>
          )}

          {sendSuccess && (
            <p role="status" className="text-[13px] font-medium text-emerald-700 dark:text-emerald-400">
              {sendSuccess}
            </p>
          )}
        </div>

        <div className="pt-4 border-t border-[var(--hairline)] flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={handleDirectSubmit}
            disabled={isSending}
            className="btn-secondary !h-[42px] !px-4 !text-[14px] gap-1.5"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isSending ? 'Envoi...' : 'Envoyer ici'}</span>
          </button>
          <a
            href={builtMessage.mailtoUrl}
            onClick={() => recordChannelDispatch('email')}
            className="btn-secondary !h-[42px] !px-4 !text-[14px]"
          >
            Envoyer par e-mail
          </a>
          <a
            href={builtMessage.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => recordChannelDispatch('whatsapp')}
            className="btn-primary !h-[42px] !px-4 !text-[14px] group"
          >
            <span>Envoyer sur WhatsApp</span>
            <ChevronRight className="w-4 h-4 chevron-slide" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
