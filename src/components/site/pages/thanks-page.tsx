"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { validerWhatsApp } from "@/lib/indicateurs-tel";
import { PAYS_VILLES } from "@/lib/pays-villes";
import {
  buildReceiptPdf,
  receiptNumberFor,
  saveReceiptBlob,
  sendReceiptPdfCopy,
  type InscriptionData,
  type OffreId,
} from "@/lib/receipt";
import { Container } from "../layout-primitives";
import { IconCheck } from "../icons";
import { TelField } from "../tel-field";
import { FireworksSnow } from "../fireworks-snow";
import { AnneeCourante } from "../annee-courante";

/**
 * PAGE — REMERCIEMENT (/thanks) des PAIEMENTS EN TRANCHES — Task 133.
 *
 * Instruction propriétaire : le coût total du programme
 * (70 000 FCFA) peut être réglé en 03 tranches — tranche 1 :
 * 25 000 FCFA à l'inscription ; tranche 2 : 25 000 FCFA
 * exactement un mois après la tranche 1 ; tranche 3 : 20 000 FCFA
 * exactement deux mois après la tranche 1 (un mois après la
 * tranche 2). Cette page est l'URL de remerciement que le
 * propriétaire configure lui-même dans son système de paiement
 * pour les paiements en tranches.
 *
 * — URL /thanks, page appelée « Remerciement » (instruction
 *   propriétaire : « dans l'URL, au lieu de remerciement, on va
 *   dire Thanks. Mais sur la page, on va appeler ça remerciement ») ;
 * — NON INDEXABLE (noindex, robots.txt — comme /bienvenue) et
 *   RELIÉE À AUCUNE page du site : uniquement accessible via l'URL
 *   (aucun lien, aucun bouton n'y mène) ;
 * — FAITE EXACTEMENT COMME LA PAGE DE BIENVENUE : mêmes design,
 *   couleurs, animations et effets — feux d'artifice tombant du
 *   haut de la page à la recharge (FireworksSnow), chorégraphie
 *   hero-line d1-d5, carte verte de confirmation, formulaire en
 *   verre (.form-label / .form-input), bouton reçu pleine largeur ;
 * — CONTENU FOCALISÉ (instruction propriétaire : « on n'aura pas de
 *   bouton d'adhésion WhatsApp ni de trucs là… un petit titre, un
 *   petit sous-titre… et ensuite le formulaire de reçu, puis le
 *   bouton de téléchargement de reçu. C'est tout ce contenu sur
 *   cette page » — la ligne du nom de l'entreprise initialement
 *   prévue « peut-être » a été SUPPRIMÉE sur instruction du
 *   propriétaire, Task 134 : « Supprime "Stevens AKPOVI — Coach
 *   d'anglais professionnel · Mr Steve English" ») : PAS de
 *   cartes étapes, PAS de bouton WhatsApp, PAS de toast de guidage,
 *   PAS de ligne entreprise ;
 * — FORMULAIRE DU REÇU = celui du tunnel programme (nom, prénom,
 *   email au format valide, numéro WhatsApp avec préfix pays) PLUS
 *   un DROPDOWN OBLIGATOIRE « La tranche payée » (première /
 *   deuxième / troisième) : c'est en fonction de la tranche
 *   choisie que le reçu est conçu ;
 * — TÉLÉCHARGEMENT : le reçu PDF se télécharge automatiquement dans
 *   l'appareil du client ET, au même instant, la copie exacte du
 *   même PDF part dans la boîte mail personnelle du coach
 *   (stevensakpovi@gmail.com — même mécanique que la page de
 *   bienvenue, Task 43/44) ;
 * — LE REÇU PDF est construit par lib/receipt.ts (offre tranche1 /
 *   tranche2 / tranche3) : désignation portant la tranche, TOTAL
 *   PAYÉ = montant de la tranche ; « CE QUE CE REÇU CONFIRME »
 *   N'ÉVOQUE JAMAIS LES TRANCHES PASSÉES (Task 135 : ni leur prix,
 *   ni leurs dates) — seulement le RESTE À PAYER (45 000 / 20 000)
 *   et la PROCHAINE ÉCHÉANCE, exactement un mois après la date du
 *   reçu ; T3 : c'est la dernière tranche, tout est soldé.
 * — TASK 136 (instruction propriétaire) : UNE FOIS le reçu
 *   téléchargé avec succès sur l'appareil, le formulaire ENTIER
 *   (avec sa phrase d'introduction « Renseigne tes vraies
 *   informations… ») est REMPLACÉ par un simple message de
 *   téléchargement réussi ; et 05 secondes après l'affichage de ce
 *   message, l'onglet de cette page de remerciement se FERME et se
 *   SUPPRIME automatiquement dans le navigateur du client (au
 *   rechargement, le formulaire revient — un nouveau reçu reste
 *   possible) ;
 * — TASK 137 (instruction propriétaire : « il faut ajouter une
 *   icône de flèche dirigeant vers le bas qui sera totalement à
 *   droite afin que l'utilisateur puisse vite comprendre que c'est
 *   un dropdown ») : le champ « La tranche payée » porte un chevron
 *   vers le bas à son extrémité DROITE — le select stylé .form-input
 *   est en appearance-none (flèche native masquée), l'utilisateur
 *   voit d'un coup d'œil que le champ est un dropdown. Icône
 *   décorative (aria-hidden) et non interactive (pointer-events
 *   none : le clic traverse et rejoint le select).
 */

/* — L'échéancier des tranches, source unique des affichages de la
 *  page (le reçu porte les mêmes montants — lib/receipt.ts). — */
const COUT_TOTAL = "70 000 FCFA";

type TrancheId = "tranche1" | "tranche2" | "tranche3";

const OPTIONS_TRANCHES: { id: TrancheId; libelle: string }[] = [
  { id: "tranche1", libelle: "Première tranche — 25 000 FCFA (à l'inscription)" },
  /* Task 134 (instruction propriétaire) : « un mois après » /
   * « deux mois après » précisés « après l'INSCRIPTION » — c'est
   * depuis l'inscription (tranche 1) que comptent +1 et +2 mois,
   * pas depuis un point flou. */
  { id: "tranche2", libelle: "Deuxième tranche — 25 000 FCFA (un mois après l'inscription)" },
  { id: "tranche3", libelle: "Troisième tranche — 20 000 FCFA (deux mois après l'inscription)" },
];

/* — Persistance locale (même mécanique que les tunnels de la page
 *  de bienvenue) : champs pré-remplis à son retour, n° de reçu
 *  stable au re-téléchargement — la DATE DE PAIEMENT de chaque
 *  tranche est ancrée à son PREMIER téléchargement (recharger ou
 *  re-télécharger plus tard ne décale jamais l'échéancier du reçu). — */
const TRANCHES_CLIENT_KEY = "mse_tranches_client";
type TranchesClient = {
  nom: string;
  prenom: string;
  email: string;
  telPays: string;
  tel: string;
  tranche: "" | TrancheId;
  /** Dates de paiement ancrées par tranche (ISO, 1er téléchargement). */
  dates: Partial<Record<TrancheId, string>>;
};

const TEL_PAYS_DEFAUT = "";

/* — TASK 136 (instruction propriétaire) : « [03 ou] 05 secondes
 *  après l'affichage du [message de succès], l'onglet de cette
 *  page de remerciement se ferme automatiquement » — 05 secondes
 *  retenues (valeur donnée en premier, laisse le temps de lire le
 *  message) ; constante unique, triviale à ajuster. — */
const FERMETURE_ONGLET_MS = 5000;

/* — Validation email : le MÊME moteur que le tunnel programme de
 *  la page de bienvenue (Task 117). — */
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
function emailValide(v: string): boolean {
  return EMAIL_RE.test(v.trim());
}

/* — Dates de l'échéancier côté PAGE (le reçu calcule les siennes
 *  avec la même règle — lib/receipt.ts, dateEcheance) : base ± n
 *  mois calendaires (« exactement un mois après »). — */
function datePlusMois(iso: string, mois: number): Date {
  const d = new Date(iso || Date.now());
  d.setMonth(d.getMonth() + mois);
  return d;
}
function dateLongueFr(d: Date): string {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(d);
}

/* — Sous-titre du hero : s'adapte EN TEMPS RÉEL à la tranche
 *  sélectionnée (le client voit immédiatement que sa sélection
 *  compte — le site reste vivant). — */
function sousTitrePour(tranche: "" | TrancheId): string {
  switch (tranche) {
    case "tranche1":
      return "Ta tranche d'inscription de 25 000 FCFA a bien été reçue.";
    case "tranche2":
      return "Ta deuxième tranche de 25 000 FCFA a bien été reçue.";
    case "tranche3":
      return "Ta troisième tranche de 20 000 FCFA a bien été reçue — le programme est désormais entièrement soldé.";
    default:
      return "Ton paiement en tranches pour le programme « De COMPRENDRE à PARLER™ » a bien été reçu.";
  }
}

/* — Récapitulatif sous le dropdown (temps réel) : MÊME information
 *  que le reçu imprimera — Task 135 (instruction propriétaire) :
 *  AUCUNE mention des tranches passées (ni leur prix, ni leurs
 *  dates, ni leur cumul soldé) ; seule compte ce qui RESTE à
 *  payer (45 000 après la tranche 1, 20 000 après la tranche 2)
 *  et la PROCHAINE échéance, exactement un mois après la date de
 *  ce paiement ; T3 : dernière tranche, tout est soldé. — */
function recapPour(tranche: TrancheId, ancreIso: string): string {
  const d = (mois: number) => dateLongueFr(datePlusMois(ancreIso, mois));
  switch (tranche) {
    case "tranche1":
      return `Reste à payer : 45 000 FCFA sur le coût total de 70 000 FCFA. Prochaine échéance : la tranche 2 (25 000 FCFA), le ${d(1)} — exactement un mois après la date de ce reçu.`;
    case "tranche2":
      return `Reste à payer : 20 000 FCFA sur le coût total de 70 000 FCFA. Prochaine échéance : la tranche 3 (20 000 FCFA), le ${d(1)} — exactement un mois après la date de ce reçu.`;
    default:
      return `C'est la dernière tranche : le coût total de la formation (${COUT_TOTAL}) est entièrement soldé — plus rien à payer.`;
  }
}

export function ThanksPage() {
  const [receiptState, setReceiptState] = useState<
    "idle" | "preparing" | "done" | "error"
  >("idle");
  /** Garde-fou anti double-clic : un seul envoi email par 4 s. */
  const lastClickRef = useRef(0);
  /** TASK 136 : vrai si le navigateur REFUSE la fermeture de
   *  l'onglet (règle anti-spoofing des onglets non ouverts par
   *  script) — le libellé sous le message s'adapte honnêtement. */
  const [fermetureRefusee, setFermetureRefusee] = useState(false);

  /* Champs obligatoires du formulaire du reçu (le même que le
   *  tunnel programme de la page de bienvenue) + la TRANCHE. */
  const [nomForm, setNomForm] = useState("");
  const [prenomForm, setPrenomForm] = useState("");
  const [emailForm, setEmailForm] = useState("");
  const [telPays, setTelPays] = useState(TEL_PAYS_DEFAUT);
  const [telLocal, setTelLocal] = useState("");
  const [tranche, setTranche] = useState<"" | TrancheId>("");
  /** Champs touchés — les erreurs ne s'affichent qu'après blur. */
  const [touches, setTouches] = useState<{
    nom: boolean;
    prenom: boolean;
    email: boolean;
    tel: boolean;
    tranche: boolean;
  }>({ nom: false, prenom: false, email: false, tel: false, tranche: false });
  /** Dates de paiement ancrées par tranche (1er téléchargement). */
  const [ancres, setAncres] = useState<Partial<Record<TrancheId, string>>>({});

  useEffect(() => {
    /* Chargement des informations persistées : un client qui
     *  revient retrouve ses champs pré-remplis, sa tranche
     *  sélectionnée et les MÊMES ancres de paiement (reçu stable,
     *  échéancier qui ne décale pas). */
    try {
      const raw = window.localStorage.getItem(TRANCHES_CLIENT_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<TranchesClient>;
      setNomForm(typeof saved.nom === "string" ? saved.nom.trim() : "");
      setPrenomForm(
        typeof saved.prenom === "string" ? saved.prenom.trim() : "",
      );
      setEmailForm(typeof saved.email === "string" ? saved.email.trim() : "");
      if (
        typeof saved.telPays === "string" &&
        PAYS_VILLES.some((p) => p.code === saved.telPays)
      ) {
        setTelPays(saved.telPays);
      }
      setTelLocal(
        typeof saved.tel === "string" ? saved.tel.replace(/\D+/g, "") : "",
      );
      if (
        saved.tranche === "tranche1" ||
        saved.tranche === "tranche2" ||
        saved.tranche === "tranche3"
      ) {
        setTranche(saved.tranche);
      }
      setAncres(saved.dates ?? {});
    } catch {
      /* ignoré — la page reste utilisable */
    }
  }, []);

  /** Nom du pays du téléphone (dropliste du préfixe). */
  const nomDuPaysTel = useMemo(
    () => PAYS_VILLES.find((p) => p.code === telPays)?.nom ?? "",
    [telPays],
  );
  /** Validation du numéro — MÊME moteur que le formulaire
   *  d'inscription (validerWhatsApp). */
  const telValide = useMemo(
    () => validerWhatsApp(nomDuPaysTel, telLocal),
    [nomDuPaysTel, telLocal],
  );
  const telErreur = telValide.ok ? "" : telValide.erreur;
  const nomOk = nomForm.trim().length >= 2;
  const prenomOk = prenomForm.trim().length >= 2;
  const emailOk = emailValide(emailForm);
  const trancheOk = tranche !== "";
  const formulaireValide =
    nomOk && prenomOk && emailOk && telValide.ok && trancheOk;

  /** Persiste les informations du client (champs + tranche + ancres
   *  de paiement) — n° de reçu et échéancier stables au retour. */
  function sauverClient(v: Partial<Omit<TranchesClient, "dates">>) {
    try {
      window.localStorage.setItem(
        TRANCHES_CLIENT_KEY,
        JSON.stringify({
          nom: v.nom ?? nomForm,
          prenom: v.prenom ?? prenomForm,
          email: v.email ?? emailForm,
          telPays: v.telPays ?? telPays,
          tel: v.tel ?? telLocal,
          tranche: v.tranche ?? tranche,
          dates: ancres,
        } satisfies TranchesClient),
      );
    } catch {
      /* ignoré */
    }
  }

  /** Téléchargement du reçu + copie email au coach AU MÊME INSTANT
   *  (instruction propriétaire : « le reçu se télécharge
   *  exactement et automatiquement dans l'appareil de l'utilisateur
   *  et, au même moment, une copie de ce reçu est envoyée dans la
   *  boîte mail personnelle » — même mécanique que la page de
   *  bienvenue : UN SEUL PDF pour les deux destinations). */
  async function handleDownloadReceipt() {
    const now = Date.now();
    if (receiptState === "preparing" || now - lastClickRef.current < 4000) {
      return;
    }
    if (!formulaireValide) {
      return;
    }
    lastClickRef.current = now;
    const offre: OffreId = tranche;
    /* Ancre de paiement de CETTE tranche : posée au premier
     *  téléchargement — le reçu et son échéancier restent
     *  strictement identiques au re-téléchargement. */
    const nouvelles = { ...ancres };
    if (!nouvelles[offre]) nouvelles[offre] = new Date().toISOString();
    setAncres(nouvelles);
    try {
      window.localStorage.setItem(
        TRANCHES_CLIENT_KEY,
        JSON.stringify({
          nom: nomForm,
          prenom: prenomForm,
          email: emailForm,
          telPays,
          tel: telLocal,
          tranche: offre,
          dates: nouvelles,
        } satisfies TranchesClient),
      );
    } catch {
      /* ignoré */
    }
    /* Le reçu est construit À PARTIR du formulaire (nom, prénom,
     *  email, téléphone/pays) + de la tranche choisie — la date de
     *  paiement ancrée porte le n° de reçu et l'échéancier. */
    const data: InscriptionData = {
      nom: nomForm.trim(),
      prenom: prenomForm.trim(),
      age: "",
      profession: "",
      ville: "",
      email: emailForm.trim(),
      pays: nomDuPaysTel,
      whatsapp: telValide.ok ? telValide.e164 : undefined,
      dateInscription: nouvelles[offre],
    };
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

  /* Ancre affichée pour le récapitulatif : l'ancre persistée si le
   *  client revient (reçu stable), sinon maintenant. */
  const ancreAffichee =
    (tranche ? ancres[tranche] : undefined) ?? new Date().toISOString();

  /* TASK 136 (instruction propriétaire) : 05 secondes après
   *  l'affichage du message de succès, l'onglet se ferme et se
   *  supprime tout seul. NB de sécurité navigateur : window.close()
   *  ne ferme QUE les onglets ouverts par script dans la plupart des
   *  navigateurs (règle anti-spoofing) — l'onglet remonté par le
   *  système de paiement ne sera donc fermé que si le navigateur
   *  l'autorise (mobile WebView : souvent oui ; Chrome/Firefox
   *  bureau : non) ; si la fermeture est refusée, la page reste
   *  posée sur le message de succès et le libellé s'adapte — aucune
   * erreur visible. Le marqueur data-fermeture-recu atteste que la
   *  fermeture a bien été DÉCLENCHÉE (audit QA). */
  useEffect(() => {
    if (receiptState !== "done") return;
    const t = window.setTimeout(() => {
      document.documentElement.setAttribute("data-fermeture-recu", "1");
      try {
        window.close();
        if (!window.closed) {
          /* parade classique pour les onglets récalcitrants */
          window.open("", "_self");
          window.close();
        }
      } catch {
        /* ignoré — jamais d'erreur visible pour le client */
      }
      if (!window.closed) setFermetureRefusee(true);
    }, FERMETURE_ONGLET_MS);
    return () => window.clearTimeout(t);
  }, [receiptState]);

  return (
    <div className="on-dark flex min-h-screen flex-col bg-black text-white">
      {/* Task 34 (retour propriétaire) : particules de feu d'artifice
          tombant du haut de la page vers le bas, comme une neige de
          fête — EXACTEMENT comme la page de bienvenue (instruction
          propriétaire Task 133 : « je veux que ça soit exactement
          comme cela sur la page de remerciement aussi »). Canvas
          fixe, aucun blocage d'interaction. */}
      <FireworksSnow />

      {/* — HERO : icône de confirmation + label « Remerciement » en
          VERT PUR #008000 + titre + sous-titre adaptatif — la
          chorégraphie hero-line d1-d5 de la page de bienvenue est
          reprise À L'IDENTIQUE. — */}
      <section className="pb-8 pt-8 lg:pb-12 lg:pt-12">
        <Container className="text-center">
          <div className="hero-line hero-d1 flex justify-center">
            <IconCheck
              className="h-12 w-12 text-[#008000] lg:h-14 lg:w-14"
              fg="#ffffff"
            />
          </div>
          <p className="hero-line hero-d2 mt-6 text-[0.75rem] font-medium uppercase tracking-[0.18em] text-[#008000]">
            Remerciement
          </p>
          {/* Task 117 (même décision que la page de bienvenue) : le
              site tutoie ses clients partout (« Ton nom », « Ta
              tranche »…) — c'est « Merci pour ta confiance. » qui
              est approprié (le vouvoiement casserait le registre). */}
          <h1 className="hero-line hero-d3 t-h1 mt-4 text-white max-[389px]:text-[1.9rem]">
            Merci pour ta confiance.
          </h1>
          <p className="hero-line hero-d4 t-body mx-auto mt-6 max-w-[38rem] text-white/75">
            {sousTitrePour(tranche)}
          </p>

          {/* FORMULAIRE OBLIGATOIRE DU REÇU : le dropdown de la
              tranche PREMIER (c'est lui qui définit le reçu), puis
              nom, prénom, email et numéro WhatsApp — mêmes classes,
              même conteneur 42 rem que la page de bienvenue
              (Task 123 : le bouton s'aligne exactement sur les
              champs).
              TASK 136 (instruction propriétaire) : une fois le reçu
              téléchargé avec succès, ce formulaire ENTIER (avec sa
              phrase d'introduction) est REMPLACÉ par un simple
              message de téléchargement réussi — plus aucun
              formulaire à l'écran, l'onglet se ferme tout seul
              05 secondes plus tard. */}
          {receiptState === "done" ? (
            <div
              data-recu-succes
              className="hero-line mx-auto mt-8 max-w-[42rem] rounded-2xl border border-[#008000]/40 bg-[#008000]/10 px-6 py-8 text-center"
            >
              <p className="t-body text-white/90">
                Ton reçu de paiement a bien été téléchargé sur ton appareil.
              </p>
              <p className="t-caption mt-3 text-white/55">
                {fermetureRefusee
                  ? "Ton reçu est téléchargé — tu peux fermer cette page."
                  : "Cette page se ferme automatiquement dans quelques secondes."}
              </p>
            </div>
          ) : (
            <>
          <div className="mx-auto mt-8 max-w-[42rem] text-left">
            <p className="t-caption text-white/70">
              Renseigne tes vraies informations et sélectionne la tranche payée
              pour télécharger ton reçu de paiement
            </p>
            <div className="mt-4 space-y-4">
              {/* — DROPDOWN DE LA TRANCHE (instruction propriétaire :
                  « dans ce dropdown, on va préciser pour qu'on puisse
                  choisir si c'est la première tranche, ou si c'est la
                  deuxième tranche, ou si c'est la troisième tranche »)
                  — obligatoire : sans tranche, le bouton du reçu reste
                  verrouillé. Select natif stylé .form-input (options
                  fond blanc / texte noir — globals.css). */}
              <div>
                <label htmlFor="recu-tranche" className="form-label">
                  La tranche payée{" "}
                  <span
                    aria-hidden="true"
                    className="font-semibold text-red-button"
                  >
                    *
                  </span>
                </label>
                <div className="relative mt-2">
                  <select
                    id="recu-tranche"
                    value={tranche}
                    onChange={(e) => {
                      setTranche(e.target.value as "" | TrancheId);
                      sauverClient({
                        tranche: e.target.value as "" | TrancheId,
                      });
                    }}
                    onBlur={() =>
                      setTouches((t) => ({ ...t, tranche: true }))
                    }
                    aria-invalid={touches.tranche && !trancheOk}
                    aria-describedby={
                      touches.tranche && !trancheOk
                        ? "err-recu-tranche"
                        : undefined
                    }
                    className={cn(
                      "form-input appearance-none pr-12",
                      touches.tranche && !trancheOk && "border-red-button",
                    )}
                  >
                    <option value="">
                      Sélectionne la tranche que tu viens de payer
                    </option>
                    {OPTIONS_TRANCHES.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.libelle}
                      </option>
                    ))}
                  </select>
                  {/* TASK 137 (instruction propriétaire : « il faut
                      ajouter une icône de flèche dirigeant vers le
                      bas qui sera totalement à droite afin que
                      l'utilisateur puisse vite comprendre que c'est
                      un dropdown ») — le select est en
                      appearance-none (flèche native masquée par le
                      style .form-input du site) : le chevron vers le
                      bas, posé à l'extrémité droite du champ,
                      signale d'un coup d'œil le dropdown. Icône
                      décorative (aria-hidden) et NON interactive
                      (pointer-events-none : le clic traverse et
                      REJOINT le select). pr-12 sur le select garde
                      le texte de l'option choisie à distance de
                      l'icône. */}
                  <svg
                    data-fleche-tranche
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3.5 6l4.5 4.5L12.5 6" />
                  </svg>
                </div>
                {touches.tranche && !trancheOk ? (
                  <p
                    id="err-recu-tranche"
                    role="alert"
                    className="form-error"
                  >
                    Sélectionne la tranche payée pour personnaliser ton reçu.
                  </p>
                ) : null}
                {/* Récapitulatif — TEMPS RÉEL : suit la tranche
                    sélectionnée, exactement l'information que le reçu
                    imprimera (Task 135 : seulement le RESTE À PAYER
                    et la PROCHAINE éCHÉANCE à +1 mois — aucune
                    mention des tranches passées). */}
                {tranche ? (
                  <p className="t-caption mt-3 text-white/55">
                    {recapPour(tranche, ancreAffichee)}
                  </p>
                ) : null}
              </div>

              {/* Nom et Prénom sur une MÊME LIGNE (même recette que
                  la page de bienvenue, Task 75). */}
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

              {/* Email (gauche) + numéro WhatsApp (droite) — même
                  disposition que le tunnel programme de la page de
                  bienvenue (Task 122). */}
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
                    onBlur={() => setTouches((t) => ({ ...t, email: true }))}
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
            </div>
          </div>

          {/* Bouton du reçu — MÊME bouton que la page de bienvenue :
              pleine largeur du conteneur 42 rem (Task 123),
              verrouillé tant que le formulaire (tranche comprise)
              n'est pas valide, télécharge le PDF ET envoie la copie
              au coach au même instant. */}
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
            {/* Pourquoi le bouton est verrouillé — mention courte
                sous le bouton (même convention que la bienvenue). */}
            {!formulaireValide && receiptState === "idle" ? (
              <p className="t-caption mt-3 text-white/55">
                Complète d&apos;abord le formulaire ci-dessus pour activer ton
                reçu.
              </p>
            ) : null}
          </div>
            </>
          )}
        </Container>
      </section>

      {/* Pied minimal (page focalisée — pas de footer global), la
          même barre de copyright que la page de bienvenue : année
          automatique (AnneeCourante). */}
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
