"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { validerWhatsApp } from "@/lib/indicateurs-tel";
import { PAYS_VILLES } from "@/lib/pays-villes";
import { PRELAUNCH_WHATSAPP_URL, WHATSAPP_GROUP_URL, waLink } from "@/lib/site";
import {
  PRODUIT_PRELAUNCH,
  pixelEventId,
  trackPixelWithCAPI,
} from "@/lib/meta-pixel";
import {
  buildReceiptPdf,
  readInscription,
  receiptNumberFor,
  saveReceiptBlob,
  sendReceiptPdfCopy,
  type InscriptionData,
  type OffreId,
} from "@/lib/receipt";
import { Container } from "../layout-primitives";
import { Reveal } from "../reveal";
import { CtaArrow } from "../buttons";
import { IconCheck, WhatsAppGlyph } from "../icons";
import { TelField } from "../tel-field";
import { FireworksSnow } from "../fireworks-snow";
import { AnneeCourante } from "../annee-courante";

/**
 * PAGE 8 — BIENVENUE (post-paiement) — instruction propriétaire Task 28.
 *
 * Page de confirmation + onboarding destinée aux clients qui viennent
 * de terminer leur paiement avec succès. Elle N'EST PAS un simple
 * « Merci pour votre paiement » : l'accompagnement commence ici —
 * rassurer, confirmer l'inscription, rappeler ce qui vient d'être
 * acheté, et mener clairement vers l'unique prochaine étape :
 * contacter le coach sur WhatsApp.
 *
 * IMPORTANT (instruction propriétaire) :
 * — AUCUNE logique de paiement ici, aucune modification du système de
 *   paiement, aucune redirection programmée depuis le checkout. C'est
 *   une page AUTONOME : le propriétaire récupère son URL
 *   (…/#/bienvenue) et la configure lui-même comme URL de redirection
 *   après paiement réussi dans son système de paiement.
 * — Page très FOCALISÉE : ni header ni footer global (aucun lien ou
 *   CTA secondaire) — un seul parcours : compréhension → WhatsApp.
 *
 * TASK 109 (instruction propriétaire) — REFONTE DE LA PAGE :
 * hero (icône + « Inscription terminée » + reçu PDF) → « Voici ce
 * qui se passe maintenant. » + les 3 cartes étapes (SOUS le bouton de
 * reçu — la carte de confirmation « Ton paiement a bien été effectué… »
 * est supprimée) → bloc « Prêt à commencer » + sous-titre + bouton
 * « Rejoindre le groupe WhatsApp » (à la place de l'ancienne section
 * claire) → copyright minimal. SUPPRESSIONS DÉFINITIVES : carte
 * « Tu es au bon endroit », titre « Tu viens de faire quelque chose
 * d'important » + sous-titres + phrase verte, bloc « Merci pour ta
 * confiance » + signature « — Coach Stevens » + emoji, section CTA
 * basse d'origine — PLUS AUCUNE section à fond blanc/gris.
 *
 * TASK 34 (retour propriétaire) :
 * — icône de confirmation + « Inscription confirmée » en ROUGE
 *   (Task 38 : devenus VERT PUR #008000, comme les coches du
 *   récapitulatif et le cachet du reçu ; Task 63 : le label devient
 *   « Inscription terminée » — hero + statut du récapitulatif) ;
 * — particules de feu d'artifice tombant du haut vers le bas comme
 *   une neige de fête (FireworksSnow — canvas plein viewport) ;
 * — TOUTES les cartes de la page en VERRE TRANSPARENT exactement
 *   comme celles du site (glass-card / glass-dark) ;
 * — section « Tu viens de choisir de passer à l'action. » sur fond
 *   GRIS (au lieu de noir) ;
 * — « Maintenant, on va transformer cette décision en progression
 *   réelle. » en rouge ;
 * — « Tu es au bon endroit… » présenté comme un PAQUET DE CARTES
 *   (cartes-fantômes décalées derrière la carte principale) ;
 * — signature « — Coach Stevens » ;
 *
 * TASK 36 (retour propriétaire) :
 * — bouton du reçu renommé « Télécharger mon Reçu (PDF) » et texte
 *   d'accompagnement sous le bouton SUPPRIMÉ ;
 * — titres des cartes « Voici ce qui se passe maintenant. » RAMENÉS
 *   AU BLANC #FFFFFF (ils étaient passés au rouge en Task 34) ;
 * — CTA « Prêt(e) à commencer ? » renommé « Contacter sur
 *   WhatsApp » ;
 * — Récapitulatif : durée « 3 mois » → « 03 mois » ;
 * — coches du statut en VERT PUR #008000 (comme le cachet PAYÉ) ;
 * — FIX anti-flash : au rechargement de #/bienvenue, le shell
 *   statique (accueil) n'est plus visible ~1 s — masqué avant le
 *   premier rendu (script inline layout.tsx + CSS globals.css),
 *   révélé par page.tsx dès que la page demandée est rendue.
 * — BOUTON DE REÇU : téléchargement d'un reçu PDF élégant,
 *   personnalisé avec les données du client (persistées par le
 *   formulaire d'inscription), cachet « PAYÉ » oblique vert pur — et
 *   AU MÊME INSTANT, copie envoyée à stevensakpovi@gmail.com : LE
 *   MÊME PDF en pièce jointe + un simple message d'envoi (Task 43).
 * — Le message WhatsApp est PRÉ-REMPLI mais jamais envoyé
 *   automatiquement : le client peut le modifier avant l'envoi.
 *   (Task 57 : remplacé par un lien DIRECT vers le groupe WhatsApp
 *   du programme — voir WHATSAPP_GROUP_URL dans site.ts.)
 *
 * TASK 58 (retour propriétaire) :
 * — les deux boutons WhatsApp reçoivent des libellés DIFFÉRENTS :
 *   CTA principal « Rejoindre la Communauté », bouton final
 *   « Rejoindre le Programme » — les deux ouvrent toujours le même
 *   groupe WhatsApp du programme ;
 * — « Maintenant, on va transformer cette décision en progression
 *   réelle. » en VERT PUR #008000 (ex-rouge Task 34).
 */

/** Task 57 (instruction propriétaire) : les boutons de la page
 *  redirigent désormais DIRECTEMENT vers le GROUPE WHATSAPP DU
 *  PROGRAMME (lien d'invitation fourni par le propriétaire) — plus de
 *  message pré-rempli à envoyer au coach : le nouveau client rejoint
 *  le groupe, l'accueil du programme s'y fait. Lien direct = ouverture
 *  immédiate, sans intermédiaire.
 *
 * TASK 60 (instruction propriétaire) — réorganisation du CTA :
 *  — l'ancienne section autonome « Prêt(e) à commencer ? » est
 *    SUPPRIMÉE : son titre, son texte et son bouton vivent désormais
 *    AU BAS DE LA CARTE « Récapitulatif » ;
 *  — le bouton est renommé « Rejoindre la Communauté WhatsApp du
 *    Programme » ;
 *  — l'ancien second bouton « Rejoindre le Programme » (message final)
 *    est remplacé par un emoji 👋 amical de taille moyenne ;
 *  — le lien texte « Télécharger mon Reçu (PDF) » de la carte
 *    Récapitulatif est SUPPRIMÉ (le gros bouton de reçu du haut de
 *    page reste la seule voie de téléchargement).
 *
 * TASK 72 (instruction propriétaire — Pre-launch) :
 *  — sur la variante ?offre=prelaunch, le champ optionnel unique
 *    « Ton nom complet » est remplacé par TROIS champs OBLIGATOIRES :
 *    Ton nom, Ton prénom, Ton numéro de téléphone (préfix sélection
 *    de pays, comme dans le formulaire du programme — TelField) ;
 *  — le bouton « Télécharger mon Reçu (PDF) » reste VERROUILLÉ
 *    (disabled) tant que les 03 champs ne sont pas tous valides ;
 *  — au clic : le reçu se télécharge ET sa copie PDF part
 *    automatiquement à stevensakpovi@gmail.com (même instant, même
 *    blob — Task 43/44), désormais enrichie du prénom, du numéro de
 *    téléphone et du pays de l'apprenant.
 *
 * TASK 117 (instruction propriétaire) — QUATRE demandes :
 *  1. LE TITRE : « corrige le titre de la page en “Merci pour ta
 *     confiance”, ou bien “merci pour votre confiance” en fonction
 *     de ce qui est plus approprié » — le site tutoie ses clients
 *     partout (« Ton nom », « Rejoins le groupe », « Tu viens de
 *     faire le premier pas ») : c'est « Merci pour ta confiance. »
 *     qui est approprié (le vouvoiement casserait le registre).
 *  2. LE FORMULAIRE DU REÇU ÉTENDU AU PROGRAMME PRINCIPAL : « Je veux
 *     que nous ajoutions un formulaire pour le bouton de
 *     téléchargement du reçu, exactement comme on l'a fait pour le
 *     pre-launch. Sans avoir rempli le formulaire, on ne peut pas
 *     cliquer, le bouton n'est pas cliquable. C'est en fonction des
 *     informations remplies que le reçu sera conçu. On s'assure que
 *     le mail saisi suit un format valide, et que le numéro fait
 *     exactement [le bon format] » — le tunnel principal reçoit
 *     QUATRE champs obligatoires (Ton nom, Ton prénom, Ton email au
 *     format valide, Ton numéro de téléphone validé par pays), le
 *     bouton reste verrouillé tant que tout n'est pas valide, et le
 *     reçu est construit À PARTIR DE CES informations (persistées
 *     localement — n° de reçu stable au re-téléchargement ; l'âge,
 *     la profession et la ville du formulaire d'inscription
 *     enrichissent le reçu quand ils sont connus). Le pre-launch
 *     garde ses trois champs (Task 72).
 *  3. LA MÊME SECTION : « le bloc “prêt à commencer” doit être dans
 *     la même section que le bloc “voici ce qui se passe maintenant”
 *     — l'espace entre les cartes et le bloc est trop grand, il
 *     semble y avoir une séparation » — les DEUX blocs vivent
 *     désormais dans UNE SEULE section : le titre « Voici ce qui se
 *     passe maintenant. », les trois cartes étapes, puis le bloc
 *     « Prêt à commencer » et son bouton, dans le même fond continu.
 *  4. LE TOAST DE GUIDAGE : un toast informatif (icône + une courte
 *     phrase, balayage lumineux périodique pour se faire remarquer)
 *     guide le client — télécharger le reçu, PUIS rejoindre le groupe
 *     WhatsApp — et RESTE à l'écran jusqu'à ce que les DEUX actions
 *     soient faites (reçu téléchargé ET bouton WhatsApp cliqué). */
/* TASK 76 (instruction propriétaire) : libellé raccourci — « Rejoindre
   le groupe WhatsApp » (le même libellé que la variante pre-launch). */
const COMMUNAUTE_LABEL = "Rejoindre le groupe WhatsApp";

/* Les 3 étapes « Et maintenant ? » (instruction propriétaire —
   Task 57 : étape 01 alignée sur le groupe WhatsApp du programme). */
const ETAPES = [
  {
    num: "01",
    titre: "Rejoins le groupe WhatsApp",
    texte:
      "Rejoins le groupe WhatsApp du programme pour confirmer ton arrivée et recevoir les informations de démarrage.",
  },
  {
    num: "02",
    titre: "Nous préparons ton démarrage",
    texte:
      "Nous échangeons sur les prochaines étapes de ton accompagnement et sur la manière dont nous allons commencer.",
  },
  {
    num: "03",
    titre: "Ton coaching commence",
    texte:
      "Nous travaillons à partir de ton niveau actuel pour construire progressivement une expression anglaise plus naturelle et plus confiante.",
  },
];

/* ============================================================
 * TASK 69 — VARIANTE PRE-LAUNCH (« Pre-launch • De COMPRENDRE à
 * PARLER™ » — 15 000 FCFA — 02 mois — première cohorte de 05) :
 * le propriétaire configure l'URL de retour du paiement Maketou du
 * produit pre-launch AVEC le paramètre
 * ?offre=prelaunch — la page adapte alors textes, récapitulatif,
 * étapes, statuts, CTA WhatsApp et REÇU (offre « prelaunch » de
 * receipt.ts). Le tunnel du programme principal reste STRICTEMENT
 * inchangé (mêmes textes, même HTML).
 * ============================================================ */
/* TASK 73 (instruction propriétaire) : libellé raccourci du CTA
 * communauté — « Rejoindre le groupe WhatsApp ». */
const PRELAUNCH_COMMUNAUTE_LABEL = "Rejoindre le groupe WhatsApp";

/* Les 3 étapes « Et maintenant ? » — variante cohorte. */
const PRELAUNCH_ETAPES = [
  {
    num: "01",
    titre: "Rejoins la communauté de la cohorte",
    texte:
      "Rejoins la communauté WhatsApp de la première cohorte pour confirmer ton arrivée et recevoir les informations de démarrage.",
  },
  {
    num: "02",
    titre: "Nous préparons le démarrage",
    texte:
      "Nous échangeons sur les prochaines étapes de ton accompagnement et sur la manière dont nous allons commencer.",
  },
  {
    num: "03",
    titre: "Ton accompagnement commence",
    texte:
      "Nous travaillons à partir de ton niveau actuel pour construire progressivement une expression anglaise plus naturelle et plus confiante.",
  },
];

/** Message WhatsApp de REPLI tant que le lien du groupe de la
 * cohorte n'a pas été fourni (PRELAUNCH_WHATSAPP_URL vide) : contact
 * direct du coach — un canal RÉEL, jamais un lien de groupe
 * inventé. Le bouton bascule automatiquement sur le groupe dès que
 * le lien est collé dans site.ts. */
const PRELAUNCH_WHATSAPP_MSG =
  "Bonjour Coach Stevens, je viens de compléter mon inscription à l'offre « Pre-launch • De COMPRENDRE à PARLER™ » (première cohorte — 02 mois). Merci de m'indiquer la communauté WhatsApp de la cohorte.";

/** Task 69 : le tunnel pre-launch n'a pas de formulaire avant
 * paiement — le client saisit son nom sur cette page pour
 * personnaliser son reçu ; il est persisté (n° de reçu stable au
 * re-téléchargement, date d'inscription = premier retour sur la
 * page). Données JAMAIS réutilisées du formulaire du programme
 * principal (elles ne correspondent pas à cette offre).
 * Task 72 (instruction propriétaire) : le champ unique « Ton nom
 * complet » devient TROIS champs OBLIGATOIRES — Ton nom, Ton
 * prénom, Ton numéro de téléphone (avec préfix sélection de pays,
 * comme dans le formulaire du programme). */
const PRELAUNCH_CLIENT_KEY = "mse_prelaunch_client";
type PrelaunchClient = {
  /** Nom de famille (champ séparé du prénom — Task 72). */
  nom: string;
  /** Prénom (champ séparé — Task 72). */
  prenom: string;
  /** Code ISO du pays du numéro (préfixe téléphonique — Task 72). */
  telPays: string;
  /** Numéro local — chiffres uniquement (Task 72). */
  tel: string;
  date: string;
};

/** TASK 76 (instruction propriétaire) : PLUS AUCUN pays par défaut —
 *  le pays doit être SÉLECTIONNÉ dans la dropliste AVANT que le champ
 *  du numéro de téléphone ne devienne saisissable (le TelField
 *  verrouille la saisie tant qu'aucun pays n'est choisi). Un client
 *  qui revient avec un pays déjà sauvegardé le retrouve sélectionné. */
const TEL_PAYS_DEFAUT = "";

/** Données de repli si les données d'inscription ne sont plus dans le
 *  navigateur (localStorage vidé, autre appareil…) — le reste reste
 *  correct, les champs absents affichent « Non renseigné » sur le
 *  PDF. */
const FALLBACK_INSCRIPTION: InscriptionData = {
  nom: "",
  age: "",
  profession: "",
  email: "",
  pays: "",
  ville: "",
  dateInscription: "",
};

/* ============================================================
 * TASK 117 — FORMULAIRE DU REÇU DU PROGRAMME PRINCIPAL (sans
 * paramètre d'URL). Exactement la mécanique du pre-launch (Task
 * 72) : le client renseigne ses informations AVANT de pouvoir
 * cliquer sur « Télécharger mon Reçu (PDF) », elles sont persistées
 * localement (n° de reçu stable au re-téléchargement, champs
 * pré-remplis à son retour) et LE REÇU EST CONSTRUIT À PARTIR
 * D'ELLES. Le tunnel principal collecte en plus L'ADRESSE EMAIL
 * (format validé en direct) : nom, prénom, email, téléphone.
 * ============================================================ */
const PROGRAMME_CLIENT_KEY = "mse_programme_client";
type ProgrammeClient = {
  /** Nom de famille. */
  nom: string;
  /** Prénom (champ séparé, comme le pre-launch). */
  prenom: string;
  /** Adresse email — format validé avant l'activation du bouton. */
  email: string;
  /** Code ISO du pays du numéro (préfixe téléphonique). */
  telPays: string;
  /** Numéro local — chiffres uniquement. */
  tel: string;
  date: string;
};

/** TASK 117 — validation de l'adresse email : un VRAI format
 *  (partie locale classique, domaine à labels séparés par des
 *  points, extension d'au moins deux lettres). « pasunemail »,
 *  « marie@entreprise » (sans extension) et « test@site..com »
 *  (double point) sont refusés NET ; « marie.dupont@entreprise.com »
 *  et « contact@site.co.uk » passent. */
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
function emailValide(v: string): boolean {
  return EMAIL_RE.test(v.trim());
}

/** Bouton principal / final — Task 57 : lien DIRECT vers le groupe
 *  WhatsApp du programme (plus de message pré-rempli au coach).
 *  Task 69 : href paramétré — groupe de la COHORTE (lien fourni par
 *  le propriétaire) ou repli contact coach pour le pre-launch.
 *  TASK 114 (instruction propriétaire) : « ajoute cette icône de flèche
 *  à tous les CTA en rouge du site » — icône ↗ (CtaArrow) après le
 *  libellé, animée au survol.
 *  TASK 117 : onClique — le clic est SIGNALÉ au toast de guidage
 *  (deuxième action attendue du client) sans rien changer au lien
 *  (nouvel onglet, la page reste ouverte). */
function WhatsAppCta({
  href,
  label,
  className,
  onClique,
  actif = true,
}: {
  href: string;
  label: string;
  className?: string;
  onClique?: () => void;
  /** TASK 118 (instruction propriétaire) : « le bouton d'adhésion au
   *  groupe WhatsApp s'active UNIQUEMENT après téléchargement du reçu.
   *  C'est après téléchargement du reçu que le bouton doit être
   *  cliquable. » — false tant que le reçu n'est pas téléchargé :
   *  le clic est ANNULÉ (preventDefault — aucune navigation, même au
   *  clavier), le lien porte aria-disabled="true" (annonce
   *  « indisponible » aux lecteurs d'écran) et les règles CSS
   *  a.cta-with-arrow[aria-disabled="true"] lui retirent remplissage
   *  de survol et soulèvement — visuellement et fonctionnelment
   *  verrouillé. */
  actif?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-disabled={actif ? undefined : true}
      onClick={(e) => {
        if (!actif) {
          e.preventDefault();
          return;
        }
        onClique?.();
      }}
      className={cn(
        "btn btn-primary t-btn cta-with-arrow",
        !actif && "cursor-not-allowed opacity-60",
        className,
      )}
    >
      <WhatsAppGlyph />
      {label}
      <CtaArrow />
    </a>
  );
}

/* ============================================================
 * TASK 117 — TOAST DE GUIDAGE (voir le bloc de documentation en
 * tête de fichier, point 4). Toast informatif (icône + UNE courte
 * phrase — jamais un pavé de texte), avec UN BALAYAGE LUMINEUX
 * périodique pour qu'on voie vite qu'il y a un toast à l'écran.
 * TASK 118 (instruction propriétaire) : le toast vit désormais dans
 * l'ANGLE SUPÉRIEUR DROIT de l'écran, en RECTANGLE aux BORDS
 * ARRONDIS du site (14 px) — une vraie toast notification, PLUS une
 * bande. pointer-events: none : il ne bloque AUCUN clic.
 * TASK 124 (instruction propriétaire) : « ce toast sera affiché
 * uniquement quand l'utilisateur n'a pas encore téléchargé le reçu
 * NI rejoint le groupe WhatsApp — il vient juste d'atterrir. Une
 * fois que le téléchargement du reçu est effectué, automatiquement
 * le toast PART et REVIENT automatiquement (avec sound) encore tout
 * en devenant “Scroll maintenant vers le bas pour rejoindre le
 * groupe WhatsApp.”, puis une fois cliqué sur le bouton d'adhésion
 * au groupe WhatsApp, le toast part IMMÉDIATEMENT » :
 * — reçu TÉLÉCHARGÉ (groupe pas encore rejoint) : le toast part
 *   (0,55 s d'effacement) puis REVIENT tout seul avec le nouveau
 *   texte ET un COURT CARILLON (deux notes montantes synthétisées
 *   en Web Audio — aucun fichier à charger) ;
 * — bouton WhatsApp CLIQUÉ : le toast part immédiatement (plus de
 *   fondu d'attente) ;
 * — le texte de l'étape 1 est « Télécharge ton reçu, puis scroll
 *   vers le bas pour rejoindre le groupe WhatsApp. » (plus de
 *   « privé » — instruction dictée).
 * ============================================================ */

/* TASK 124 — CARILLON DU RETOUR du toast : « le toast part et
   revient automatiquement (avec sound) ». Deux notes montantes
   (E5 → A5, ~0,45 s) synthétisées en Web Audio, volume doux. Le
   contexte audio est créé dans la foulée du CLIC de téléchargement
   (geste utilisateur — les navigateurs autorisent l'audio) ; si le
   navigateur garde le contexte bloqué, le toast revient quand même
   — muet, JAMAIS d'erreur remontée. */
function carillonRetourToast(ctx: AudioContext | null): void {
  if (!ctx) return;
  try {
    void ctx.resume().catch(() => undefined);
    const t0 = ctx.currentTime;
    const volume = ctx.createGain();
    volume.connect(ctx.destination);
    volume.gain.setValueAtTime(0.0001, t0);
    volume.gain.exponentialRampToValueAtTime(0.16, t0 + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.48);
    const note = (freq: number, debut: number, duree: number) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t0 + debut);
      osc.connect(volume);
      osc.start(t0 + debut);
      osc.stop(t0 + debut + duree);
    };
    note(659.25, 0, 0.16); /* E5 */
    note(880, 0.13, 0.3); /* A5 */
  } catch {
    /* silencieux — le retour visuel du toast suffit */
  }
}

function ToastGuidage({
  recuTelecharge,
  whatsappClique,
}: {
  recuTelecharge: boolean;
  whatsappClique: boolean;
}) {
  const [phase, setPhase] = useState<"visible" | "partant" | "fini">(
    "visible",
  );
  /* TASK 124 : contexte audio du carillon de retour — préparé dans
     la foulée du clic de téléchargement (geste utilisateur), joué au
     RETOUR du toast. */
  const audioRef = useRef<AudioContext | null>(null);
  /* TASK 117 — LE TOAST NE COUVRE JAMAIS LES BOUTONS D'ACTION : dès
     qu'il recouvre le bouton du reçu ou le bouton WhatsApp (zone de
     l'écran), il s'efface doucement et revient dès que la voie est
     libre — le client voit TOUJOURS net le bouton qu'il cherche, le
     toast reste un guide qui ne gêne jamais (pointer-events: none
     en renfort : même sous le toast, les clics passent). */
  const toastRef = useRef<HTMLDivElement>(null);
  const [ecarte, setEcarte] = useState(false);
  useEffect(() => {
    if (phase !== "visible") return;
    let raf = 0;
    const verifier = () => {
      raf = 0;
      const toast = toastRef.current;
      if (!toast) return;
      const tr = toast.getBoundingClientRect();
      const cibles = [
        document.querySelector("[data-bouton-recu]"),
        document.querySelector(
          'a[href*="chat.whatsapp.com"], a[href*="wa.me"]',
        ),
      ];
      const touche = cibles.some((c) => {
        if (!c) return false;
        const r = c.getBoundingClientRect();
        /* Marge de 6 px : un recouvrement d'un ou deux pixels (bord
           frôlé) ne fait pas s'écarter le toast — évite tout
           clignotement quand la limite est pile entre les deux. */
        const MARGE = 6;
        return (
          r.top < tr.bottom - MARGE &&
          r.bottom > tr.top + MARGE &&
          r.left < tr.right - MARGE &&
          r.right > tr.left + MARGE
        );
      });
      setEcarte((v) => (v === touche ? v : touche));
    };
    const planifier = () => {
      if (!raf) raf = requestAnimationFrame(verifier);
    };
    verifier();
    window.addEventListener("scroll", planifier, { passive: true });
    window.addEventListener("resize", planifier);
    /* Renfort périodique LÉGER (deux getBoundingClientRect toutes les
       400 ms — négligeable) : les animations d'entrée du hero et du
       toast, l'ouverture du clavier mobile ou tout reflow peuvent
       déplacer les boutons SANS événement scroll — la vérification
       converge toujours vers le bon état. */
    const interval = window.setInterval(verifier, 400);
    return () => {
      window.removeEventListener("scroll", planifier);
      window.removeEventListener("resize", planifier);
      window.clearInterval(interval);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [phase]);
  useEffect(() => {
    /* TASK 124 (instruction propriétaire) : « une fois cliqué sur le
       bouton d'adhésion au groupe WhatsApp, le toast part
       immédiatement » — plus de fondu d'attente : le toast est retiré
       DE L'ÉCRAN sur-le-champ (phase « fini » → return null). */
    if (whatsappClique) {
      setPhase("fini");
      return;
    }
    /* Rien encore téléchargé : le toast vient d'apparaître (texte
       de l'étape 1) — rien à animer. */
    if (!recuTelecharge) return;
    /* Le reçu VIENT d'être téléchargé : le toast PART (0,55 s
       d'effacement) puis REVIENT automatiquement (l'animation
       d'entrée se rejoue — l'animation-name change) avec le
       NOUVEAU texte et le CARILLON. Le contexte audio est préparé
       ICI, dans la foulée du clic de téléchargement (geste
       utilisateur encore frais — les navigateurs autorisent
       l'audio). */
    if (!audioRef.current) {
      try {
        const AC: typeof AudioContext | undefined =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (AC) audioRef.current = new AC();
      } catch {
        /* pas d'audio — le retour visuel suffit */
      }
    }
    setPhase("partant");
    const t = setTimeout(() => {
      carillonRetourToast(audioRef.current);
      setPhase("visible");
    }, 620);
    return () => clearTimeout(t);
  }, [recuTelecharge, whatsappClique]);
  /* Libère le contexte audio au démontage (navigation, fin de
     page) — jamais d'erreur remontée. */
  useEffect(
    () => () => {
      const ctx = audioRef.current;
      if (ctx) void ctx.close().catch(() => undefined);
    },
    [],
  );
  if (phase === "fini") return null;
  const etapeRecu = !recuTelecharge;
  return (
    <div
      ref={toastRef}
      role="status"
      aria-live="polite"
      className={cn(
        "toast-guidage",
        phase === "partant" && "toast-guidage-partant",
        ecarte && "toast-guidage-ecarte",
      )}
    >
      <span className="toast-guidage-icone" aria-hidden="true">
        {etapeRecu ? (
          /* Icône Téléchargement — même dessin que le bouton du reçu. */
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 3v12" />
            <path d="m7 11 5 5 5-5" />
            <path d="M5 21h14" />
          </svg>
        ) : (
          /* Icône WhatsApp — l'action restante. */
          <WhatsAppGlyph />
        )}
      </span>
      <span className="toast-guidage-texte">
        {/* TASK 124 (instruction propriétaire) : « le texte du toast
            devrait être “Télécharge ton reçu, puis scroll vers le bas
            pour rejoindre le groupe WhatsApp.” et non… WhatsApp
            privé. » (plus de « privé ») ; une fois le reçu
            téléchargé, le toast part et REVIENT automatiquement (avec
            carillon) « tout en devenant “Scroll maintenant vers le
            bas pour rejoindre le groupe WhatsApp.” ». */}
        {etapeRecu
          ? "Télécharge ton reçu, puis scroll vers le bas pour rejoindre le groupe WhatsApp."
          : "Scroll maintenant vers le bas pour rejoindre le groupe WhatsApp."}
      </span>
    </div>
  );
}

export function BienvenuePage() {
  /* Données d'inscription persistées par le formulaire (client-only :
     lecture au montage pour éviter tout écart d'hydratation). */
  const [inscription, setInscription] = useState<InscriptionData | null>(null);
  const [receiptState, setReceiptState] = useState<
    "idle" | "preparing" | "done" | "error"
  >("idle");
  /** Garde-fou anti double-clic : un seul envoi email par 4 s. */
  const lastClickRef = useRef(0);

  /* Task 69 — variante pre-launch : détectée au montage via le
     paramètre d'URL ?offre=prelaunch (URL de retour Maketou du produit
     de pre-launch configurée par le propriétaire). */
  const [prelaunch, setPrelaunch] = useState(false);
  /* TASK 117 — le clic sur le bouton du groupe WhatsApp (seconde
     action attendue du toast de guidage). */
  const [whatsappClique, setWhatsappClique] = useState(false);
  /* Task 72 + TASK 117 — champs OBLIGATOIRES du formulaire du reçu,
     PARTAGÉS par les deux tunnels (un seul variant s'affiche à la
     fois) : nom, prénom, téléphone (+ email sur le programme
     principal). Persistance locale propre à chaque tunnel
     (PRELAUNCH_CLIENT_KEY / PROGRAMME_CLIENT_KEY). */
  /** Nom de famille saisi par le client (reçu + email coach — champ
   *  séparé du prénom). */
  const [nomForm, setNomForm] = useState("");
  /** Prénom saisi par le client (champ séparé). */
  const [prenomForm, setPrenomForm] = useState("");
  /** TASK 117 — adresse email du client (tunnel programme) : le reçu
   *  et la copie email au coach l'utilisent ; format validé. */
  const [emailForm, setEmailForm] = useState("");
  /** Téléphone : code ISO du pays (préfixe) + numéro local en
   *  chiffres. */
  const [telPays, setTelPays] = useState(TEL_PAYS_DEFAUT);
  const [telLocal, setTelLocal] = useState("");
  /** Champs touchés — les erreurs ne s'affichent qu'après blur
   *  (même convention que le formulaire d'inscription). */
  const [touches, setTouches] = useState<{
    nom: boolean;
    prenom: boolean;
    email: boolean;
    tel: boolean;
  }>({ nom: false, prenom: false, email: false, tel: false });
  /** Date du premier retour sur la page — ancre le n° de reçu,
   *  stable au re-téléchargement (un ref par tunnel). */
  const prelaunchDateRef = useRef("");
  const programmeDateRef = useRef("");

  useEffect(() => {
    setInscription(readInscription());
    const estPrelaunch =
      new URLSearchParams(window.location.search).get("offre") === "prelaunch";
    if (!estPrelaunch) {
      /* TASK 117 — tunnel PROGRAMME PRINCIPAL : chargement des
         informations du formulaire du reçu (mse_programme_client).
         Un client qui revient retrouve ses champs pré-remplis et
         le MÊME n° de reçu (date ancrée au premier passage). */
      setPrelaunch(false);
      try {
        const raw = window.localStorage.getItem(PROGRAMME_CLIENT_KEY);
        const saved = raw
          ? (JSON.parse(raw) as Partial<ProgrammeClient>)
          : null;
        const date = saved?.date || new Date().toISOString();
        programmeDateRef.current = date;
        const nom = typeof saved?.nom === "string" ? saved.nom.trim() : "";
        const prenom =
          typeof saved?.prenom === "string" ? saved.prenom.trim() : "";
        const email =
          typeof saved?.email === "string" ? saved.email.trim() : "";
        let telPaysCharge = TEL_PAYS_DEFAUT;
        if (
          typeof saved?.telPays === "string" &&
          PAYS_VILLES.some((p) => p.code === saved.telPays)
        ) {
          telPaysCharge = saved.telPays;
        }
        const tel =
          typeof saved?.tel === "string" ? saved.tel.replace(/\D+/g, "") : "";
        setNomForm(nom);
        setPrenomForm(prenom);
        setEmailForm(email);
        setTelPays(telPaysCharge);
        setTelLocal(tel);
        window.localStorage.setItem(
          PROGRAMME_CLIENT_KEY,
          JSON.stringify({
            nom,
            prenom,
            email,
            telPays: telPaysCharge,
            tel,
            date,
          } satisfies ProgrammeClient),
        );
      } catch {
        programmeDateRef.current = new Date().toISOString();
      }
      return;
    }
    setPrelaunch(true);
    try {
      const raw = window.localStorage.getItem(PRELAUNCH_CLIENT_KEY);
      const saved = raw ? (JSON.parse(raw) as Partial<PrelaunchClient>) : null;
      const date = saved?.date || new Date().toISOString();
      prelaunchDateRef.current = date;
      /* Task 72 — migration de l'ancien format {nom, date} : le nom
         était saisi D'UN BLOC (« Awa Kponou ») → premier mot =
         PRÉNOM, le reste = NOM (convention francophone). Le nom
         complet reconstitué est identique → le n° de reçu des
         téléchargements précédents reste STABLE. */
      let nom = "";
      let prenom = "";
      if (typeof saved?.nom === "string") {
        nom = saved.nom.trim();
      }
      if (typeof saved?.prenom === "string" && saved.prenom.trim()) {
        prenom = saved.prenom.trim();
      } else if (nom) {
        const parts = nom.split(/\s+/);
        if (parts.length >= 2) {
          prenom = parts[0];
          nom = parts.slice(1).join(" ");
        }
      }
      let telPaysCharge = TEL_PAYS_DEFAUT;
      if (
        typeof saved?.telPays === "string" &&
        PAYS_VILLES.some((p) => p.code === saved.telPays)
      ) {
        telPaysCharge = saved.telPays;
      }
      const tel =
        typeof saved?.tel === "string" ? saved.tel.replace(/\D+/g, "") : "";
      setNomForm(nom);
      setPrenomForm(prenom);
      setTelPays(telPaysCharge);
      setTelLocal(tel);
      window.localStorage.setItem(
        PRELAUNCH_CLIENT_KEY,
        JSON.stringify({
          nom,
          prenom,
          telPays: telPaysCharge,
          tel,
          date,
        } satisfies PrelaunchClient),
      );
    } catch {
      prelaunchDateRef.current = new Date().toISOString();
    }
  }, []);

  /** TASK 59 + CONVERSIONS API — META PIXEL : « Purchase » à
   *  l'arrivée sur cette page. Cette page est l'URL de retour du
   *  PAIEMENT RÉUSSI configurée par le propriétaire dans son système
   *  de paiement (mymaketou) : un visiteur ici = un achat confirmé.
   *  Valeur 70 000, devise XOF (franc CFA) — exploitée par Meta pour
   *  l'optimisation des campagnes sur les CLIENTS PAYANTS et le
   *  calcul du ROAS. Copie serveur Conversions API avec le MÊME
   *  event_id (déduplication automatique) + email/téléphone du reçu
   *  (localStorage d'inscription) hachés SHA-256 côté serveur pour
   *  un match d'identité maximal. */
  useEffect(() => {
    /* Lecture DIRECTE du localStorage (l'état inscription est peint
       de façon asynchrone — à la montée il est encore null) : le
       Purchase doit partir immédiatement avec les données client. */
    const data = readInscription();
    /* Task 69 : le Purchase porte l'offre réellement payée —
       pre-launch (15 000 XOF) quand l'URL de retour Maketou
       contient ?offre=prelaunch, programme principal sinon. */
    const estPrelaunch =
      new URLSearchParams(window.location.search).get("offre") === "prelaunch";
    trackPixelWithCAPI(
      "Purchase",
      estPrelaunch
        ? {
            content_name: PRODUIT_PRELAUNCH.content_name,
            content_type: "product",
            value: PRODUIT_PRELAUNCH.value,
            currency: PRODUIT_PRELAUNCH.currency,
          }
        : {
            content_name: "De Comprendre à Parler™",
            content_type: "product",
            value: 70000,
            currency: "XOF",
          },
      {
        eventId: pixelEventId("purchase"),
        pii: {
          email: data?.email,
          phoneE164: data?.whatsapp || undefined,
        },
      },
    );
  }, []);

  /* ============================================================
   * TASK 72 + TASK 117 — FORMULAIRE OBLIGATOIRE DU REÇU (les DEUX
   * tunnels). Les champs (Nom, Prénom, Numéro de téléphone avec
   * préfix pays — et, sur le tunnel programme, l'ADRESSE EMAIL au
   * format valide) doivent être TOUS valides avant que le bouton
   * « Télécharger mon Reçu (PDF) » ne soit CLIQUABLE (instruction
   * propriétaire : le bouton reste disabled tant que tout n'est pas
   * renseigné — c'est en fonction de ces informations que le reçu
   * est conçu).
   * ============================================================ */
  /** Nom du pays du téléphone (dropliste du préfixe). */
  const nomDuPaysTel = useMemo(
    () => PAYS_VILLES.find((p) => p.code === telPays)?.nom ?? "",
    [telPays],
  );
  /** Validation du numéro — MÊME moteur que le formulaire
   *  d'inscription (validerWhatsApp : longueurs par pays, indicatif
   *  retapé retiré, tronc « 0 »…). */
  const telValide = useMemo(
    () => validerWhatsApp(nomDuPaysTel, telLocal),
    [nomDuPaysTel, telLocal],
  );
  /* TASK 121 (instruction propriétaire) : le label du champ est
     devenu « Numéro WhatsApp » — les messages de validerWhatsApp
     (« Indique ton numéro WhatsApp sans l'indicatif… », « Pour le
     Bénin, un numéro WhatsApp compte en général… ») sont désormais
     TRANSMIS TELS QUELS : leur vocabulaire « numéro WhatsApp »
     colle maintenant au libellé du champ (l'ancien remplacement
     « numéro WhatsApp » → « numéro » datait du label « Numéro de
     téléphone », qu'il fallait réconcilier). */
  const telErreur = telValide.ok ? "" : telValide.erreur;
  const nomOk = nomForm.trim().length >= 2;
  const prenomOk = prenomForm.trim().length >= 2;
  /* TASK 117 — l'email n'est collecté que sur le tunnel programme ;
     il doit suivre un VRAI format pour activer le bouton. */
  const emailOk = prelaunch || emailValide(emailForm);
  const formulaireValide =
    nomOk && prenomOk && emailOk && telValide.ok;

  /** Persiste les informations du client du tunnel courant — n° de
   *  reçu et données stables au re-téléchargement (même mécanique
   *  que la Task 69/72 ; TASK 117 : étendue au programme principal,
   *  avec l'email, sous sa propre clé mse_programme_client). */
  function sauverClient(
    v: Partial<Omit<PrelaunchClient, "date"> & { email?: string }>,
  ) {
    try {
      if (prelaunch) {
        window.localStorage.setItem(
          PRELAUNCH_CLIENT_KEY,
          JSON.stringify({
            nom: v.nom ?? nomForm,
            prenom: v.prenom ?? prenomForm,
            telPays: v.telPays ?? telPays,
            tel: v.tel ?? telLocal,
            date: prelaunchDateRef.current || new Date().toISOString(),
          } satisfies PrelaunchClient),
        );
      } else {
        window.localStorage.setItem(
          PROGRAMME_CLIENT_KEY,
          JSON.stringify({
            nom: v.nom ?? nomForm,
            prenom: v.prenom ?? prenomForm,
            email: v.email ?? emailForm,
            telPays: v.telPays ?? telPays,
            tel: v.tel ?? telLocal,
            date: programmeDateRef.current || new Date().toISOString(),
          } satisfies ProgrammeClient),
        );
      }
    } catch {
      /* ignoré */
    }
  }

  /** Téléchargement du reçu + copie email au coach AU MÊME INSTANT
   *  (instruction propriétaire Task 34 : « exactement au même instant
   *  où il le télécharge » ; revue Task 43 : la copie est LE REÇU PDF
   *  LUI-MÊME en pièce jointe — le même blob que le téléchargement,
   *  identique octet pour octet — simplement accompagné d'un court
   *  message d'envoi). */
  async function handleDownloadReceipt() {
    const now = Date.now();
    if (receiptState === "preparing" || now - lastClickRef.current < 4000) {
      return;
    }
    /* Task 72 + TASK 117 : double garde — le bouton est déjà
       disabled tant que les champs obligatoires ne sont pas tous
       valides (les DEUX tunnels, désormais). */
    if (!formulaireValide) {
      return;
    }
    lastClickRef.current = now;
    /* Task 69 : l'offre du reçu suit le tunnel réellement emprunté. */
    const offre: OffreId = prelaunch ? "prelaunch" : "programme";
    let data = inscription ?? FALLBACK_INSCRIPTION;
    if (prelaunch) {
      /* Le tunnel prelaunch n'a pas de formulaire avant paiement :
         seules les données saisies sur CETTE page sont utilisées —
         jamais celles d'un ancien formulaire du programme principal
         (elles ne correspondent pas à cette offre).
         Task 72 : nom + PRÉNOM séparés (reçu : « Prénom Nom ») ;
         le PAYS du téléphone remplit la ligne « Ville, Pays » du
         reçu et le bloc « Pays » de l'email au coach ; le numéro
         E.164 sert de contact (ligne contact du reçu + email). */
      data = {
        ...FALLBACK_INSCRIPTION,
        nom: nomForm.trim(),
        prenom: prenomForm.trim(),
        pays: nomDuPaysTel,
        whatsapp: telValide.ok ? telValide.e164 : undefined,
        dateInscription: prelaunchDateRef.current,
      };
    } else {
      /* TASK 117 — LE REÇU DU PROGRAMME PRINCIPAL EST CONSTRUIT À
         PARTIR DU FORMULAIRE DE TÉLÉCHARGEMENT DU REÇU (« c'est en
         fonction des informations remplies que le reçu sera conçu »)
         : nom, prénom, email et numéro de téléphone saisis sur CETTE
         page PRIMENT. L'âge, la profession et la ville — déjà
         communiqués au formulaire d'inscription quelques minutes
         plus tôt — ENRICHISSENT le reçu quand ils sont connus
         (repli propre « Non renseigné » sinon) ; le pays du
         téléphone complète la ligne « Ville, Pays ». */
      const base = inscription ?? FALLBACK_INSCRIPTION;
      data = {
        ...FALLBACK_INSCRIPTION,
        age: base.age,
        profession: base.profession,
        ville: base.ville,
        nom: nomForm.trim(),
        prenom: prenomForm.trim(),
        email: emailForm.trim(),
        pays: nomDuPaysTel || base.pays,
        whatsapp: telValide.ok ? telValide.e164 : undefined,
        dateInscription:
          programmeDateRef.current || base.dateInscription,
      };
    }
    const receiptNo = receiptNumberFor(data, offre);
    setReceiptState("preparing");
    try {
      // UN SEUL PDF construit, utilisé pour les DEUX destinations :
      // téléchargement client + copie coach (pièce jointe identique).
      const { blob, filename } = await buildReceiptPdf(data, offre);
      sendReceiptPdfCopy(blob, filename, data, receiptNo, offre);
      saveReceiptBlob(blob, filename);
      setReceiptState("done");
    } catch {
      setReceiptState("error");
    }
  }

  return (
    <div className="on-dark flex min-h-screen flex-col bg-black text-white">
      {/* Task 34 (retour propriétaire) : particules de feu d'artifice
          tombant du haut de la page vers le bas, comme une neige de
          fête — canvas fixe, aucun blocage d'interaction. */}
      <FireworksSnow />

      {/* — HERO : icône de confirmation + label « Inscription
          terminée » en VERT PUR #008000 (Task 38 — ex-rouge Task 34 ;
          Task 63 : ex-« Inscription confirmée »)
          + titre + bouton de reçu PDF —
          TASK 121 (instruction propriétaire) : l'espace TOUT EN HAUT de
          la page — au-dessus de l'icône de confirmation — est RÉDUIT
          DE MOITIÉ (« réduis de moitié l'espace qui est totalement au
          top de la page, c'est-à-dire l'espace qui est au-dessus de
          l'icône ») : pt-16 → pt-8 (64 → 32 px) et lg:pt-24 → lg:pt-12
          (96 → 48 px) — l'espace du BAS (pb) reste inchangé. — */}
      <section className="pb-8 pt-8 lg:pb-12 lg:pt-12">
        <Container className="text-center">
          <div className="hero-line hero-d1 flex justify-center">
            {/* Task 38 : pastille + label en VERT PUR #008000
                (confirmation = succès) — coche blanche conservée
                pour le contraste sur la pastille verte. */}
            <IconCheck
              className="h-12 w-12 text-[#008000] lg:h-14 lg:w-14"
              fg="#ffffff"
            />
          </div>
          <p className="hero-line hero-d2 mt-6 text-[0.75rem] font-medium uppercase tracking-[0.18em] text-[#008000]">
            Inscription terminée
          </p>
          {/* Task 34 (fix responsive) : « accompagnement. » en Fraunces
              mesure ~310px à 36px — un seul mot plus large que le
              conteneur (280px) sous ~360px de viewport → 10px de
              débordement. Taille légèrement réduite sur très petits
              écrans uniquement (au-dessus de 390px, le clamp t-h1
              reprend et le mot tient).
              TASK 117 (instruction propriétaire) : « corrige le titre
              de la page en “Merci pour ta confiance”, ou bien “merci
              pour votre confiance” en fonction de ce qui est plus
              approprié » — le site tutoie ses clients partout : c'est
              « Merci pour ta confiance. » (le tutoiement, cohérent
              avec « Ton nom », « Rejoins le groupe », « Tu viens de
              faire le premier pas »). */}
          <h1 className="hero-line hero-d3 t-h1 mt-4 text-white max-[389px]:text-[1.9rem]">
            Merci pour ta confiance.
          </h1>
          <p className="hero-line hero-d4 t-body mx-auto mt-6 max-w-[38rem] text-white/75">
            {prelaunch ? (
              <>
                Tu viens de rejoindre la première cohorte du Pre-launch — deux
                mois pour commencer à pratiquer l&apos;anglais, étape par étape.
              </>
            ) : (
              <>
                Tu viens de faire le premier pas vers un anglais que tu ne te
                contentes plus de comprendre — mais que tu oses réellement
                parler.
              </>
            )}
          </p>

          {/* TASK 72 + TASK 117 (instruction propriétaire) : FORMULAIRE
              OBLIGATOIRE AVANT LE REÇU — les DEUX tunnels. Le client
              DOIT renseigner son NOM, son PRÉNOM et son NUMÉRO DE
              TÉLÉPHONE (avec préfix sélection de pays, comme dans le
              formulaire du programme) — et, sur le tunnel programme,
              son ADRESSE EMAIL au format valide — avant que le bouton
              du reçu ne soit cliquable. « C'est en fonction des
              informations remplies que le reçu sera conçu. » Style =
              formulaire d'inscription (.form-label / .form-input /
              .form-error, astérisque rouge). Persisté localement —
              jamais réutilisé à d'autres fins.
              TASK 122 (instruction propriétaire) : « les champs du
              formulaire de reçu sont trop petits de largeur. Il faut
              les arranger un peu, un tout petit peu » — le conteneur
              passait de 26 à 30 rem (416 → 480 px).
              TASK 123 (instruction propriétaire) : « le champ de
              numéro WhatsApp est très, très petit en termes de
              longueur… il faut augmenter la longueur des champs parce
              que la portion de sélection de pays couvre presque
              moitié du champ. Or nous voulons que la taille du champ
              de saisie du numéro soit comme la longueur du champ du
              numéro WhatsApp. Augmente encore la longueur des
              champs » — le conteneur passe de 30 à 42 rem (480 →
              672 px) : chaque colonne gagne ~96 px (232 → 328 px), la
              zone de saisie du numéro passe de 136 à 232 px —
              EXACTEMENT l'ancienne longueur totale du champ WhatsApp
              (la part du segment pays retombe de 41 % à 29 %), et
              l'email comme les champs de nom se rallongent d'autant
              (« l'augmentation de la longueur des champs va aussi
              permettre de rallonger… le champ d'email… et aussi des
              champs de nom »). */}
          <div className="mx-auto mt-8 max-w-[42rem] text-left">
            {/* TASK 75 (instruction propriétaire) : texte
                d'introduction. */}
            <p className="t-caption text-white/70">
              Renseigne tes vraies informations pour télécharger ton reçu de
              paiement
            </p>
            <div className="mt-4 space-y-4">
              {/* TASK 75 (instruction propriétaire) : Nom et Prénom
                  sur une MÊME LIGNE (2 colonnes) — l'email (programme)
                  et le numéro de téléphone restent en dessous,
                  pleine largeur. */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="recu-nom" className="form-label">
                    Ton nom{" "}
                    <span
                      aria-hidden="true"
                      className="font-semibold text-red-button"
                    >
                      *
                    </span>
                  </label>
                  <input
                    id="recu-nom"
                    type="text"
                    autoComplete="family-name"
                    value={nomForm}
                    onChange={(e) => {
                      setNomForm(e.target.value);
                      sauverClient({ nom: e.target.value });
                    }}
                    onBlur={() => setTouches((t) => ({ ...t, nom: true }))}
                    aria-invalid={touches.nom && !nomOk}
                    aria-describedby={
                      touches.nom && !nomOk ? "err-recu-nom" : undefined
                    }
                    placeholder="Ex. : Kponou"
                    className={cn(
                      "form-input mt-2",
                      touches.nom && !nomOk && "border-red-button",
                    )}
                  />
                  {touches.nom && !nomOk ? (
                    <p
                      id="err-recu-nom"
                      role="alert"
                      className="form-error"
                    >
                      Indique ton nom (nom de famille).
                    </p>
                  ) : null}
                </div>
                <div>
                  <label htmlFor="recu-prenom" className="form-label">
                    Ton prénom{" "}
                    <span
                      aria-hidden="true"
                      className="font-semibold text-red-button"
                    >
                      *
                    </span>
                  </label>
                  <input
                    id="recu-prenom"
                    type="text"
                    autoComplete="given-name"
                    value={prenomForm}
                    onChange={(e) => {
                      setPrenomForm(e.target.value);
                      sauverClient({ prenom: e.target.value });
                    }}
                    onBlur={() => setTouches((t) => ({ ...t, prenom: true }))}
                    aria-invalid={touches.prenom && !prenomOk}
                    aria-describedby={
                      touches.prenom && !prenomOk
                        ? "err-recu-prenom"
                        : undefined
                    }
                    placeholder="Ex. : Awa"
                    className={cn(
                      "form-input mt-2",
                      touches.prenom && !prenomOk && "border-red-button",
                    )}
                  />
                  {touches.prenom && !prenomOk ? (
                    <p
                      id="err-recu-prenom"
                      role="alert"
                      className="form-error"
                    >
                      Indique ton prénom.
                    </p>
                  ) : null}
                </div>
              </div>
              {/* TASK 117 — champ EMAIL (tunnel programme uniquement) :
                  le format est validé EN DIRECT ; le reçu et la copie
                  email au coach l'utilisent.
                  TASK 122 (instruction propriétaire) : « le champ de
                  numéro de téléphone devrait être sur la MÊME LIGNE que
                  le champ d'email, À DROITE du champ d'email » — email
                  à gauche, numéro WhatsApp à droite (même recette que
                  Nom/Prénom au-dessus, Task 75 : 2 colonnes à TOUS les
                  viewports). Sur le tunnel prelaunch (pas d'email), le
                  numéro garde sa pleine largeur. */}
              {!prelaunch ? (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="recu-email" className="form-label">
                      Ton email{" "}
                      <span
                        aria-hidden="true"
                        className="font-semibold text-red-button"
                      >
                        *
                      </span>
                    </label>
                    <input
                      id="recu-email"
                      type="email"
                      autoComplete="email"
                      value={emailForm}
                      onChange={(e) => {
                        setEmailForm(e.target.value);
                        sauverClient({ email: e.target.value });
                      }}
                      onBlur={() =>
                        setTouches((t) => ({ ...t, email: true }))
                      }
                      aria-invalid={touches.email && !emailOk}
                      aria-describedby={
                        touches.email && !emailOk ? "err-recu-email" : undefined
                      }
                      placeholder="Ex. : prenom.nom@email.com"
                      className={cn(
                        "form-input mt-2",
                        touches.email && !emailOk && "border-red-button",
                      )}
                    />
                    {touches.email && !emailOk ? (
                      <p
                        id="err-recu-email"
                        role="alert"
                        className="form-error"
                      >
                        Indique une adresse email valide (ex. :
                        prenom.nom@email.com).
                      </p>
                    ) : null}
                  </div>
                  <TelField
                    id="recu-tel"
                    pays={telPays}
                    tel={telLocal}
                    onPaysChange={(codePays) => {
                      setTelPays(codePays);
                      sauverClient({ telPays: codePays });
                    }}
                    onTelChange={(numero) => {
                      setTelLocal(numero);
                      sauverClient({ tel: numero });
                    }}
                    onBlur={() => setTouches((t) => ({ ...t, tel: true }))}
                    error={touches.tel && !telValide.ok ? telErreur : undefined}
                  />
                </div>
              ) : (
                <TelField
                  id="recu-tel"
                  pays={telPays}
                  tel={telLocal}
                  onPaysChange={(codePays) => {
                    setTelPays(codePays);
                    sauverClient({ telPays: codePays });
                  }}
                  onTelChange={(numero) => {
                    setTelLocal(numero);
                    sauverClient({ tel: numero });
                  }}
                  onBlur={() => setTouches((t) => ({ ...t, tel: true }))}
                  error={touches.tel && !telValide.ok ? telErreur : undefined}
                />
              )}
            </div>
          </div>

          {/* Task 34 : reçu PDF officiel — cachet PAYÉ vert
              oblique, personnalisé, copie automatique au coach.
              Task 72 + TASK 117 (instruction propriétaire) : sur les
              DEUX tunnels, le bouton reste VERROUILLÉ (disabled) tant
              que les champs obligatoires ne sont pas tous valides.
              TASK 123 (instruction propriétaire) : « assure-toi que le
              bouton de téléchargement des ressources est exactement la
              même longueur que la longueur qu'occupent les champs. Au
              niveau du bouton de reçu, on va commencer au même niveau
              de gauche des champs et finir complètement au bord à
              droite — donc complètement la largeur du champ et du
              formulaire » — le bouton vit désormais dans LE MÊME
              conteneur de 42 rem que le formulaire (mx-auto
              max-w-[42rem]) et le remplit en pleine largeur (w-full) :
              son bord gauche s'aligne EXACTEMENT sur le bord gauche
              des champs, son bord droit sur leur bord droit, aux DEUX
              tunnels et à TOUS les viewports. */}
          <div className="hero-line hero-d5 mx-auto mt-10 max-w-[42rem]">
            <button
              type="button"
              data-bouton-recu
              onClick={handleDownloadReceipt}
              disabled={receiptState === "preparing" || !formulaireValide}
              className="btn btn-primary t-btn inline-flex w-full items-center gap-3 text-[1.0625rem] disabled:cursor-not-allowed disabled:opacity-70"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M12 3v12" />
                <path d="m7 11 5 5 5-5" />
                <path d="M5 21h14" />
              </svg>
              {receiptState === "preparing"
                ? "Téléchargement du reçu en cours…"
                : receiptState === "error"
                  ? "Réessayer le téléchargement"
                  : "Télécharger mon Reçu (PDF)"}
            </button>
            {/* Task 72 + TASK 117 : pourquoi le bouton est verrouillé —
                mention courte sous le bouton (les deux tunnels). */}
            {!formulaireValide && receiptState === "idle" ? (
              <p className="t-caption mt-3 text-white/55">
                Complète d&apos;abord le formulaire ci-dessus pour activer ton
                reçu.
              </p>
            ) : null}
            {/* Task 36 (retour propriétaire) : le texte « Reçu officiel
                personnalisé — cachet PAYÉ… » sous le bouton est
                SUPPRIMÉ. */}
          </div>
        </Container>
      </section>

      {/* — ET MAINTENANT ? + PRÊT À COMMENCER — UNE SEULE SECTION —
          TASK 117 (instruction propriétaire) : « le bloc “prêt à
          commencer” doit être dans la même section que le bloc “voici
          ce qui se passe maintenant”, parce que j'ai constaté que
          l'espace qui est entre les cartes de la section “voici ce
          qui se passe maintenant” et le bloc “prêt à commencer” est
          trop [grand] et il semble y avoir une séparation. Donc ça,
          tout doit être sur la même section. » — le titre « Voici ce
          qui se passe maintenant. », les TROIS cartes étapes, puis le
          bloc « Prêt à commencer » et son bouton vivent désormais
          DANS LA MÊME SECTION, sur le même fond continu, sans la
          coupure visuelle des deux sections d'avant.
          TASK 109 : le bloc qui vivait sous le bouton de reçu (carte
          de confirmation « Ton paiement a bien été effectué… ») reste
          SUPPRIMÉ ; Task 34 : cartes en VERRE sombre ; Task 36 :
          titres des cartes blancs. — */}
      <section className="relative overflow-hidden py-12 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[14%] top-[2rem] h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,rgba(255,26,26,0.24)_0%,transparent_62%)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[14%] bottom-[2rem] h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgba(96,110,190,0.24)_0%,transparent_62%)] blur-2xl"
        />
        <Container className="relative">
          <Reveal>
            <h2 className="t-h2 text-center text-white">
              Voici ce qui se passe maintenant.
            </h2>
          </Reveal>
          <div className="mx-auto mt-10 grid max-w-[60rem] gap-6 md:grid-cols-3 lg:mt-14">
            {(prelaunch ? PRELAUNCH_ETAPES : ETAPES).map((e, i) => (
              <Reveal key={e.num} variant="zoom" delay={i * 120}>
                <div className="glass-card glass-dark card-hover h-full p-6 lg:p-7">
                  <Reveal
                    as="p"
                    variant="pop"
                    delay={i * 120 + 200}
                    className="font-display text-[2rem] font-medium leading-none text-white/30"
                  >
                    {e.num}
                  </Reveal>
                  <h3 className="t-h3 mt-5 text-white">{e.titre}</h3>
                  <p className="t-body mt-3 text-white/75">{e.texte}</p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* — PRÊT À COMMENCER — DANS LA MÊME SECTION (TASK 117) :
              plus de bord de section ni de double espacement entre
              les cartes étapes et ce bloc — une simple respiration
              verticale (mt-14/mt-16), le même fond, aucune
              séparation. TASK 109 : l'ancienne section claire (rappel
              du programme + 4 cartes récapitulatives) reste SUPPRIMÉE
              — remplacée par ce bloc, son sous-titre et le bouton
              « Rejoindre le groupe WhatsApp ». — */}
          <Reveal className="mx-auto mt-12 max-w-[36rem] lg:mt-14">
            <div className="text-center">
              <h2 className="t-h2 text-white">Prêt à commencer</h2>
              <p className="t-body mt-3 text-white/75">
                {prelaunch ? (
                  <>
                    Rejoins la communauté WhatsApp de la première cohorte
                    pour confirmer ton arrivée et préparer le démarrage.
                  </>
                ) : (
                  <>
                    Rejoins le groupe WhatsApp du programme pour confirmer
                    ton arrivée et préparer ton accompagnement.
                  </>
                )}
              </p>
              <div className="mt-8 flex justify-center">
                {/* Task 57 : lien DIRECT vers le groupe WhatsApp du
                    programme. Task 69 : variante prelaunch — groupe de
                    la COHORTE si le lien a été fourni
                    (PRELAUNCH_WHATSAPP_URL), sinon repli contact coach —
                    jamais un lien inventé.
                    TASK 117 : le clic est signalé au TOAST DE GUIDAGE
                    (deuxième action attendue — le toast ne disparaît
                    qu'après le reçu ET ce clic).
                    TASK 118 (instruction propriétaire) : le bouton
                    n'est CLIQUABLE qu'une fois le reçu TÉLÉCHARGÉ
                    (actif={receiptState === "done"}) — verrouillé avant. */}
                <WhatsAppCta
                  href={
                    prelaunch
                      ? PRELAUNCH_WHATSAPP_URL || waLink(PRELAUNCH_WHATSAPP_MSG)
                      : WHATSAPP_GROUP_URL
                  }
                  label={
                    prelaunch
                      ? PRELAUNCH_WHATSAPP_URL
                        ? PRELAUNCH_COMMUNAUTE_LABEL
                        : "Contacter le coach sur WhatsApp"
                      : COMMUNAUTE_LABEL
                  }
                  onClique={() => setWhatsappClique(true)}
                  actif={receiptState === "done"}
                  className="w-full sm:w-auto"
                />
              </div>
              {/* TASK 118 : pourquoi le bouton est verrouillé — mention
                  courte sous le bouton (même convention que le bouton du
                  reçu), tant que le reçu n'a pas été téléchargé. */}
              {receiptState !== "done" ? (
                <p className="t-caption mt-3 text-white/55">
                  Télécharge d&apos;abord ton reçu — ce bouton s&apos;activera
                  ensuite.
                </p>
              ) : null}
            </div>
          </Reveal>
        </Container>
      </section>

      {/* TASK 117 — TOAST DE GUIDAGE : voir le composant ToastGuidage.
          Visible dès l'arrivée sur la page, il guide le client
          (télécharger le reçu → rejoindre le groupe WhatsApp) et ne
          disparaît qu'une fois les DEUX actions faites. */}
      <ToastGuidage
        recuTelecharge={receiptState === "done"}
        whatsappClique={whatsappClique}
      />

      {/* Pied minimal (page focalisée — pas de footer global) : la barre
          reste collée en bas de viewport même si le contenu est court.
          TASK 118 (instruction propriétaire) : le copyright devient
          « © Stevens Akpovi - <année> » avec l'année AUTOMATIQUE
          (AnneeCourante — se met à jour tout seul à chaque nouvelle
          année, en temps réel, comme sur le web). */}
      <div className="mt-auto border-t border-white/10 py-8">
        <Container>
          <p className="t-caption text-center text-white/40">
            © Stevens Akpovi - <AnneeCourante />
          </p>
        </Container>
      </div>
    </div>
  );
}
