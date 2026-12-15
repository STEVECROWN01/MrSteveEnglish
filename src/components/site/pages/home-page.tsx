"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useInView, usePrefersReducedMotion } from "@/lib/motion";
import { CTA_LABELS, OFFRE } from "@/lib/site";
import { INCLUS, VALUE_STACK } from "@/lib/inclusions";
import { Container, Eyebrow, Prose, Section } from "../layout-primitives";
import { CtaButton } from "../buttons";
import { IconCheck, IconCross } from "../icons";
import { Reveal } from "../reveal";
import { CountUp } from "../count-up";
import { StickyCTA } from "../sticky-cta";
import { MicrophoneScene } from "../microphone-scene";
import { ResponsiveImage } from "../responsive-image";
import { FaqAccordion } from "../faq-accordion";
import { CarteUrgenceEthique } from "../carte-inaction";
import { PaymentLogos } from "../payment-logos";
import {
  StaggerTestimonials,
  type TemoignageItem,
} from "../stagger-testimonials";
import { CircularGallery } from "../circular-gallery";
import MethodesJournal, {
  type MethodeSpread,
} from "../methodes-carousel";
import { PRODUIT, trackPixelWithCAPI, pixelEventId } from "@/lib/meta-pixel";

/**
 * PAGE 1 — ACCUEIL — FUNNEL DE CONVERSION AUTOUR DE L'OFFRE UNIQUE
 * (instruction propriétaire : le site vend une TRANSFORMATION, pas des
 * cours — « Comprendre l'anglais » → « Oser le parler » → « Parler avec
 * confiance »).
 * Parcours (instruction propriétaire) : problème → coût de l'inaction →
 * solution → méthode → transformation → offre → preuve → FAQ → CTA.
 * Une seule offre partout : Programme « De "Comprendre" à "Parler" » —
 * 03 mois — 70 000 FCFA — paiement unique. Aucun multi-format, aucune
 * mention d'offre 2 mois, aucun compte à rebours inventé (urgence
 * strictement éthique). Voix première personne : le coach parle en « je ».
 */

export function HomePage() {
  /* TASK 107 — META PIXEL « ViewContent » : l'événement vivait sur la
     page /programme (SUPPRIMÉE — le site devient une page de vente
     unique) — l'accueil présente désormais L'OFFRE UNIQUE : un
     visiteur ici a vu le produit. Déclenché UNE fois par montée du
     composant (navigations <Link> internes remontent le composant),
     copie serveur Conversions API avec le même event_id
     (déduplication Meta). Le funnel Events Manager reste complet :
     ViewContent (accueil) → Lead + InitiateCheckout (inscription) →
     Purchase (bienvenue). */
  useEffect(() => {
    trackPixelWithCAPI(
      "ViewContent",
      {
        content_name: PRODUIT.content_name,
        content_category: PRODUIT.content_category,
        content_ids: PRODUIT.content_ids,
        content_type: PRODUIT.content_type,
        value: PRODUIT.value,
        currency: PRODUIT.currency,
      },
      { eventId: pixelEventId("viewcontent") },
    );
  }, []);

  return (
    <>
      <Hero />
      <ProblemeAgitation />
      <Solution />
      <PourquoiCaMarchaitPas />
      <Accompagnement />
      <AvantApres />
      <CeQueTuAchetes />
      <CeQuiEstInclus />
      <Temoignages />
      <QuiSuisJe />
      <PourQui />
      <BandeMotsCles />
      <SectionPrix />
      <Garantie />
      <FaqSection />
      <CtaFinal />
      {/* TASK 116 (instruction propriétaire) : « le bouton qui s'affiche
          au bottom de l'écran quand on scroll, le bouton découvrir le
          programme… ça doit être s'inscrire maintenant. Renomme ça. » */}
      <StickyCTA href="/inscription" label={CTA_LABELS.sticky} />
    </>
  );
}

/** Fin du titre hero — machine à écrire rotative (instruction
 *  propriétaire) : « ta gorge se noue. » → « ta gorge se serre. » →
 *  « tu te bloques. » → « tu perds tes mots. » puis retour à la première,
 *  en boucle infinie. La phrase est FRAPPÉE lettre par lettre (~75 ms),
 *  tenue 3 s APRÈS la fin de la frappe (le chrono démarre une fois la
 *  phrase complète — pas au début de la frappe), puis EFFACÉE lettre par
 *  lettre (~40 ms, retour arrière) — la suivante est frappée immédiatement
 *  après l'effacement complet.
 *  Zéro déplacement du texte environnant : un réservoir invisible (la
 *  variante la plus large) occupe la boîte finale dès le premier rendu et
 *  le texte frappé s'y superpose — la boîte ne change jamais de hauteur.
 *  Rendu serveur identique au client (aucun décalage d'hydratation) ;
 *  SEO/lecteurs d'écran : copie sr-only de la première variante dans le
 *  h1. Reduced motion : texte statique sur la première variante. */
const HERO_PHRASES = [
  "ta gorge se noue.",
  "ta gorge se serre.",
  "tu te bloques.",
  "tu perds tes mots.",
] as const;

/* Réservoir = la plus large des variantes : garantit la hauteur maximale
   que la frappe peut occuper, quel que soit le viewport. */
const HERO_RESERVE = "tu perds tes mots.";

const TYPE_MS = 75; // frappe : ~1,3 s pour la phrase la plus longue
const DELETE_MS = 40; // effacement : retour arrière plus rapide
const HOLD_MS = 3000; // tenue APRÈS la fin de la frappe (instruction)
/* TASK 92 : la première frappe attend la fin de la CASCADE DE MOTS du
   titre (mots 150→570 ms + 550 ms d'animation ≈ 1 120 ms) — elle
   démarre à 1 150 ms, après que le titre entier est posé. */
const FIRST_TYPE_DELAY_MS = 1150;

function HeroTypewriter() {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"waiting" | "typing" | "deleting">(
    "waiting",
  );
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const current = HERO_PHRASES[index];
    let t: ReturnType<typeof setTimeout> | undefined;

    if (phase === "waiting") {
      // Première frappe : après la révélation de la ligne hero-d2
      // (délai 230 ms + animation 600 ms).
      t = setTimeout(() => setPhase("typing"), FIRST_TYPE_DELAY_MS);
    } else if (phase === "typing") {
      if (text.length < current.length) {
        t = setTimeout(
          () => setText(current.slice(0, text.length + 1)),
          TYPE_MS,
        );
      } else {
        // Phrase complète : le chrono de 3 s démarre ICI.
        t = setTimeout(() => setPhase("deleting"), HOLD_MS);
      }
    } else if (text.length > 0) {
      t = setTimeout(
        () => setText(current.slice(0, text.length - 1)),
        DELETE_MS,
      );
    } else {
      // Effacement complet : phrase suivante, frappe immédiate.
      setIndex((i) => (i + 1) % HERO_PHRASES.length);
      setPhase("typing");
    }

    return () => {
      if (t) clearTimeout(t);
    };
  }, [text, phase, index, reduced]);

  if (reduced) {
    return (
      <span className="hero-line hero-d2 block hero-phrase-type">
        {HERO_PHRASES[0]}
      </span>
    );
  }

  return (
    <span className="hero-line hero-d2 block relative">
      {/* Réservoir invisible : réserve exactement la boîte finale dès le
          premier rendu — aucun mouvement du texte environnant pendant la
          frappe ou l’effacement. */}
      <span aria-hidden="true" className="invisible">
        {HERO_RESERVE}
      </span>
      {/* Texte frappé, superposé au réservoir — rouge verrouillé DA §19
          (même rouge que les CTA). */}
      <span aria-hidden="true" className="hero-phrase-type absolute inset-0">
        {text}
      </span>
    </span>
  );
}

/* — TASK 92 : NOUVEAU HERO — layout copié de SteveMarketing
     (instruction propriétaire : reproduire leur section hero en
     conservant notre texte, SANS le header) :
     BUREAU : grille deux colonnes — texte à gauche, IMAGE À DROITE sur
     sa PLAQUE GRISE inclinée 2,5° (l'image ne couvre plus le fond, elle
     est À CÔTÉ du texte) ; MOBILE : titre → image → texte (même ordre
     que la référence).
     TASK 93 (instruction propriétaire) : FORMAT D'AFFICHAGE DE L'IMAGE
     EXACTEMENT CELUI DE LA RÉFÉRENCE — au BUREAU le recadrage VERTICAL
     2:3 de notre photo de hero (627×941, généré sans interpolation
     depuis le master pre-launch) à hauteur min(72svh,640px), w-auto,
     sur sa PLAQUE CARRÉE (côté = hauteur de l'image + 24 px, débordant
     à gauche et à droite) ; sur MOBILE/TABLETTE la photo HORIZONTALE
     d'origine, pleine largeur sur plaque rectangulaire (débord 12 px)
     — les DEUX mécaniques copiées de la référence (leur portrait
     vertical 1024×1536 au bureau / leur photo horizontale 1672×941 en
     mobile). Les DEUX figures portent loading=lazy : celle qui est
     display:none n'est jamais téléchargée sur l'autre écran ; un
     preload media (min-width:1024px) chauffe le portrait vertical des
     bureaux.
     CASCADE DE MOTS (copie) : chaque mot du titre apparaît en fondu +
     montée 0,9 em, 550 ms, cadence 35 ms — démarre au premier rendu,
     sans attendre l'hydratation. La machine à écrire est conservée
     (première frappe recalée à 1 150 ms, après la cascade).
     CHORÉGRAPHIE DU BLOC VISUEL (copie, globals.css .hero-anim-*) :
     0-1 s la plaque surgit d'un point en rebond ; 1-2 s l'image
     arrive depuis la droite et se pose dessus ; 2-3 s le badge nom
     « Stevens AKPOVI » apparaît en fondu pendant que le BLOC D'AVIS
     CLIENTS est JETÉ sur l'image pour l'épingler (coin HAUT-gauche —
     Task 93) ; ensuite balancement continu du bloc épinglé
     (.mockup-sway). PAS de mockup épinglé (instruction) — c'est le bloc
     d'avis qui est épinglé, dans un box, avec nos DONNÉES RÉELLES :
     les portraits de TOUS les témoins (Task 131 : photos publiées
     Sarah, David, Michael + monogrammes P, A, E, S — pile DÉRIVÉE de
     TEMOIGNAGES, AvisAvatars), étoiles + NOTE « 4,9/5 » à leur droite
     (moyenne VRAIE des notes, Task 131), texte « +07 Témoignages »
     (total DÉRIVÉ des 7 cartes de la section — Task 130/131)
     DESSOUS les étoiles (Task 93 : même rangement que le bloc de
     preuve sociale de la référence), lien d'ancre vers #temoignages
     (clic = scroll direct vers la section — Task 130).
     FOND : noir plein + nappes maison rouge/bleu (langage des sections
     noires du site) — le header transparent garde son texte blanc.
     IMAGE : l'ancien HERO-01 de fond est supprimé du site — remplacé
     par l'image du hero de la landing pre-launch (portrait du
     fondateur, nette — Task 85).
     TASK 94 (instructions propriétaire) : (1) LE HERO RESTE
     ENTIÈREMENT VISIBLE SANS DÉFILEMENT sur TOUTES les tailles
     d'écran (bureau, tablette, mobile) — la section garde
     min-h-[100svh] + justify-center (elle ne fait jamais plus d'un
     écran) et le contenu est compacté pour Y TENIR : paddings
     resserrés (pt-76/pb-6 mobile, lg:pt-28/lg:pb-8 bureau — le
     débord bureau de l'ancienne combinaison pt-32+pb-24+image 72svh
     dépassait l'écran sur les ordinateurs de 768 px de haut), titre
     au plancher mobile abaissé (2,5 → 1,75 rem), gaps resserrés, et
     TROIS PALIERS DE COMPACITÉ pour téléphones courts (copiés de la
     référence — voir globals.css #hero) ; (2) l'image du bureau
     passe en recadrage 3:4 (706×941, fenêtre CONTENANT l'ancienne
     2:3 — image plus large à hauteur égale, ~72 % de la plaque
     carrée au lieu de ~64 %) et sa hauteur monte à
     min(74svh,660px) : l'image est PLUS GRANDE par rapport à la
     plaque grise derrière elle (le « trop petite » du
     propriétaire) ; (3) le BLOC D'AVIS est épinglé SUR LA PHOTO
     ELLE-MÊME (left-4/top-4 mobile, lg:left-5/lg:top-5 bureau —
     plus aucun débord au-dessus de la photo sur la plaque grise
     derrière), toujours dans l'angle supérieur gauche, texte
     « +03 apprenants témoignent » DESSOUS les étoiles.
     prefers-reduced-motion : tout apparaît immédiatement. — */

/* Cascade de mots (copie de l'animation « reveal-fold-word » du site de
   référence) : chaque mot est un span inline-block ; le décalage
   (base + i × 35 ms) est posé en inline — la cascade démarre dès le
   premier rendu. L'espace entre les mots reste un espace texte normal
   (hors des spans) : les retours à la ligne du h1 sont inchangés. */
function HeroWords({ text, base }: { text: string; base: number }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((mot, i) => (
        <Fragment key={i}>
          <span className="hero-word" style={{ animationDelay: `${base + i * 35}ms` }}>
            {mot}
          </span>
          {/* L'espace vit HORS du span inline-block : un espace final
              DANS un inline-block est rogné par le traitement des
              blancs (chaque inline-block est son propre contexte de
              formatage) — l'espace texte entre les blocs, lui, est
              préservé (réduit à un seul) : les mots restent espacés. */}
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

/* Étoile d'avis — remplie, jaune (même teinte #FACC15 que la référence).
   TASK 101 (instruction propriétaire : « le badge d'avis… je veux que
   ça soit AGRANDI exactement comme dans le projet de référence ») :
   TAILLES EXACTES de la référence (PreuveSocialeAvis — étoiles h-3 w-3,
   12 px) sur TOUTES les tailles, mobile compris — la référence ne
   compacte jamais ses étoiles ; seuls les téléphones les plus courts
   (paliers globals.css ≤ 620 px de haut / ≤ 340 px de large) gardent
   un compactage de survie (contrainte permanente « hero entièrement
   visible »). Le svg garde son viewBox 24, mis à l'échelle par
   width/height CSS. */
function EtoileAvis() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="#FACC15"
      aria-hidden="true"
      className="h-3 w-3"
    >
      <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
    </svg>
  );
}

/* Bloc d'avis clients (copie du DESIGN de preuve sociale de la
   référence : avatars empilés + 5 étoiles jaunes) épinglé SUR l'image
   — dans un box (instruction : « on va mettre dans un box, dans un
   bloc qu'on va épingler sur notre image »). TASK 93 (instructions
   propriétaire) : épinglé dans l'ANGLE SUPÉRIEUR GAUCHE de l'image,
   et le texte « +03 apprenants témoignent » vit DESSOUS les étoiles
   (avatars + étoiles en première ligne) — même rangement que le bloc
   de preuve sociale de la référence. DONNÉES RÉELLES : les 3 avatars
   publiés (Sarah, David, Michael — il n'existe pas d'avatar publié
   pour les autres témoins : ils portent des monogrammes dans la
   section). TASK 130 (instruction propriétaire : « lorsqu'on clique sur
   le bloc d'avis… lorsqu'on clique sur les photos de profil, ça doit
   ramener directement, scroller down et ramener directement dans la
   section de témoignages ») : le bloc ENTIER est un LIEN D'ANCRE vers
   la section (#temoignages) — clic = défilement direct. w-fit : la
   largeur du box est exactement son
   contenu (aucune coupure de texte). Balancement continu
   .mockup-sway autour du point d'appui haut — comme une vraie image
   épinglée au mur. TASK 131 : les portraits du bloc viennent de
   TEMOIGNAGES (voir AvisAvatars près du tableau) — TOUS les témoins,
   photos publiées + monogrammes. */

function Hero() {
  return (
    /* TASK 100 (retours propriétaire) : « enlève le badge d'avis client
       qui est épinglé sur l'image dans le hero et mets-le plutôt
       AU-DESSUS DU TITRE » + « sur mobile l'image doit être en PREMIÈRE
       position dans la section, ensuite le titre, ensuite la
       description, etc. » + « rassure-toi qu'il y a de l'espace entre
       l'image et le titre, entre le titre et la description et entre la
       description et le CTA sur mobile ».
       TASK 102 (instruction propriétaire) : « Sur les écrans vertical,
       le bloque d'avis client du hero doit être AU-DESSUS DE L'IMAGE
       et non en dessous » — sur mobile/tablette PORTRAIT l'ordre
       devient BADGE → IMAGE → TITRE → DESCRIPTION → CTA. MÉCANISME :
       le wrapper du bloc titre devient display:contents SOUS lg —
       ses enfants (badge d'avis + h1) deviennent des ITEMS DE GRILLE
       DIRECTS et leurs classes order s'appliquent : badge order-1,
       image order-2, h1 order-3, texte bas order-4. AU BUREAU (lg),
       le wrapper redevient block (lg:block) : badge + titre restent
       regroupés dans la colonne gauche exactement comme avant (le
       bureau est INTACT au pixel). BUDGET VERTICAL INCHANGÉ : le mt-2
       (8 px) déménage du wrapper au h1, le mb-3 (12 px) du badge
       sépare désormais badge→image au lieu de badge→titre — le total
       de la pile est identique (28+32 = 32+28), la contrainte
       « hero entièrement visible » reste satisfaite aux mêmes
       viewports. */
    <section
      id="hero"
      className="on-dark relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-black pb-3 pt-[62px] text-white lg:pb-2 lg:pt-[84px]"
    >
      {/* Nappes maison rouge/bleu (langage des sections noires du site) */}
      <div
        aria-hidden="true"
        className="blob-drift pointer-events-none absolute left-[-6%] top-[-10%] h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgba(255,26,26,0.30)_0%,transparent_62%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="blob-drift-alt pointer-events-none absolute bottom-[-14%] right-[-6%] h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(96,110,190,0.30)_0%,transparent_62%)] blur-2xl"
      />

      <Container className="relative w-full">
        {/* TASK 97 (retour propriétaire : « trop d'espace entre le
            titre et la description ») : rangées [auto_1fr] — la rangée
            1 du titre est AUTO : elle épouse EXACTEMENT la hauteur du
            titre, tout le mou restant part dans la rangée 2 (1fr). La
            description (rangée 2, alignée en haut) se colle donc sous
            le titre à gap-y-6 près, et non plus calée en bas de la
            grille contre le bas de l'image — l'espace titre→description
            passe de 51-141 px mesurés à ~24 px constants. */}
        {/* TASK 99 (retours propriétaire) : (a) le BLOC TEXTE (titre +
            description + CTA + ligne programme) VERTICALEMENT CENTRÉ sur
            l'axe de l'image et bien respiré en interne, COMME LA RÉFÉRENCE
            SteveMarketing — grille lg:items-center + rangées auto_auto +
            titre lg:self-end / bloc bas lg:self-start : l'air restant se
            répartit AU-DESSUS du titre et SOUS la ligne programme, le bloc
            entier vit centré contre l'image (l'image, plus haute que le
            texte, ne bouge PAS d'un pixel) ; (b) écart titre→description =
            gap vertical FLUIDE de la grille clamp(1.25rem,2vw,2.25rem),
            exactement la valeur de la référence (était 24 px fixes) ;
            (c) marges description→CTA et CTA→ligne programme passent aux
            clamps fluides de la référence (voir hero-cta / hero-caption). */}
        <div className="hero-grid grid items-center gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:grid-rows-[auto_auto] lg:items-center lg:gap-x-16 lg:gap-y-[clamp(1.25rem,2vw,2.25rem)]">
          {/* ---------- Bloc titre : badge d'avis + h1 (bureau :
              colonne gauche, haut — écrans VERTICAUX : voir Task 102,
              badge en order-1 AVANT l'image, h1 en order-3 APRÈS
              l'image, via display:contents sous lg) ---------- */}
          {/* lg:relative + lg:z-10 (copie référence) : la PLAQUE CARRÉE du
              portrait vertical déborde à gauche jusqu'à la colonne de
              texte sur les grands écrans — le texte reste ainsi TOUJOURS
              au-dessus d'elle, jamais sous son léger voile gris. */}
          <div className="contents lg:block lg:relative lg:z-10 lg:col-start-1 lg:row-start-1 lg:self-end">
            {/* TASK 100 (instruction propriétaire) : le BLOC D'AVIS
                clients n'est PLUS épinglé sur l'image — il vit en FLUX
                AU-DESSUS DU TITRE, preuve sociale d'ouverture de la
                colonne de texte (mobile comme bureau). Structure
                conservée (Task 93) : avatars empilés + 5 étoiles jaunes
                ligne 1, « +07 Témoignages » (synchronisé sur les 7
                cartes — Task 130) ligne 2 DESSOUS
                les étoiles, bloc entier = lien d'ANCRE vers la section
                témoignages #temoignages (clic = scroll direct, Task
                130). TASK 131 : la pile d'avatars groupe les portraits
                des SEPT témoins (photos + monogrammes — AvisAvatars) et
                la note « 4,9/5 » (moyenne VRAIE) vit À DROITE des
                étoiles sur leur ligne. Plus de contrainte de coin ni de
                dégagement du visage : tailles confortables sur toutes
                tailles (avatars 20 px, étoiles 12 px, texte 10 px sur
                UNE ligne — les replis/compactages de coin Task 98 sont
                retirés) ; les téléphones courts compactent via les
                paliers globals.css. NETTETÉ (Task 95, conservé) :
                AUCUN transform permanent — l'entrée hero-avis-in se
                termine sur transform: none, fond opaque bg-black/85
                SANS backdrop-blur. Classe hero-avis : cible des paliers
                de compacité (globals.css). */}
            {/* TASK 101 (instructions propriétaire : « le titre, la
                description, le CTA, le texte en dessous, c'est trop
                coincé, il n'y a pas d'aération — organisation visuelle
                très professionnelle » + « le badge d'avis… AGRANDI
                exactement comme dans le projet de référence ») :
                AGRANDI AUX TAILLES EXACTES de la référence
                (PreuveSocialeAvis) — avatars 20 px (h-5 w-5, TOUTES
                tailles — la référence ne les compacte jamais), étoiles
                12 px, texte 10 px / 11 px ≥ 640 — ET même RANGEMENT que
                la référence : avatars empilés à GAUCHE | fin trait
                vertical de séparation (divide-x, 6-8 px chaque côté) |
                groupe droite = 5 étoiles JAUNES ligne 1, texte
                « +03 apprenants témoignent » DESSOUS les étoiles.
                Marge badge→titre : clamp de la référence (mt des étoiles
                → titre chez elle : 0,375rem→1,2vw→1,05rem = 16,4 px à
                1366) ; mobile mb-3 (12 px). Le compactage de survie ne
                vit plus que dans les paliers globals.css des téléphones
                courts. */}
            {/* TASK 102 : order-1 = AU-DESSUS DE L'IMAGE sur les écrans
                verticaux ; mb-2 (8 px) mobile — badge→image = 8 + gap 20
                = 28 px (16 px nets après le débord de plaque 12 px, le
                MÊME écart visuel que l'ancien image→texte) ; paliers
                globals.css (téléphones courts) compactent ce mb à 0. */}
            {/* TASK 103 (instructions propriétaire : « enlève le fond
                noir du bloc d'avis — fais exactement comme le projet de
                référence ») : le fond du badge est SUPPRIMÉ — comme la
                référence (PreuveSocialeAvis : « le bloc vit
                exclusivement dans sa couleur originale »), avatars +
                étoiles + texte se posent DIRECTEMENT sur le fond du hero,
                séparés par le fin trait vertical divide-x — AUCUNE boîte
                noire, aucun arrondi, aucun padding de boîte. Bureau :
                blanc sur le fond noir du hero, exactement la référence.
                TASK 103-bis (instruction : « sur mobile/écran vertical,
                épinglé dans l'angle supérieur droit de l'image ») : sous
                lg cette instance de flux est CACHÉE (hidden lg:block) —
                une instance épinglée sur l'image prend le relais (voir
                .hero-wrap) ; au bureau (lg+) elle reste EN FLUX
                AU-DESSUS DU TITRE. */}
            <div className="hero-anim-avis hero-avis order-1 mb-2 w-fit hidden lg:block lg:mb-[clamp(0.375rem,1.2vw,1.05rem)]">
              <Link
                href="#temoignages"
                className="hero-avis-link flex w-fit items-center divide-x divide-white/25 text-white"
                onClick={() => {
                  /* TASK 130 (instruction propriétaire : « lorsqu'on
                     clique sur le bloc d'avis… sur les photos de
                     profil, ça doit ramener directement, scroller down
                     et ramener directement dans la section de
                     témoignages ») : un clic RÉPÉTÉ (ancre déjà active
                     dans l'URL) ne déclenche PAS la navigation native du
                     navigateur — scrollIntoView garantit le retour à la
                     section À CHAQUE clic (scroll-mt respecté, Lenis se
                     synchronise aux scrolls natifs). */
                  document.getElementById("temoignages")?.scrollIntoView();
                }}
              >
                {/* TASK 131 (instruction propriétaire : « les photos de
                    profil regroupées doivent être les photos de TOUS
                    les témoignages… et non juste quelques-unes ») : la
                    pile groupe les portraits des SEPT témoins — photos
                    publiées (Sarah, David, Michael) + monogrammes des
                    témoins sans photo (P, A, E, S), MÊME représentation
                    que la section — DÉRIVÉ de TEMOIGNAGES (AvisAvatars,
                    synchronisation temps réel).
                    TAILLE RÉFÉRENCE : 20 px à TOUTES les tailles
                    d'écran, chevauchement -space-x-1.5, padding 8 px
                    avant le trait vertical (pr-2 = pl-2 du groupe
                    droite). */}
                <span className="flex -space-x-1.5 pr-2">
                  <AvisAvatars />
                </span>
                {/* Groupe droite (comme la référence) : 5 étoiles
                    jaunes ligne 1 + le texte DESSOUS les étoiles
                    (instruction Task 93 conservée) — tailles texte
                    10 px / 11 px ≥ 640 = exactement la référence
                    (text-[10px] sm:text-[11px]). Classe
                    hero-avis-text : cible des paliers de compacité
                    (globals.css).
                    TASK 131 (instruction propriétaire : « à la droite
                    des cinq étoiles il y avait la note d'avis… ramène
                    ça immédiatement, en synchronisation avec le total
                    des avis, vraie et à jour en temps réel ») : la
                    note (moyenne VRAIE des notes des témoignages,
                    format FR 4,9, DÉRIVÉE de TEMOIGNAGES) vit À
                    DROITE des étoiles SUR leur ligne — la rangée
                    n'est plus aria-hidden pour que la note reste
                    lisible aux lecteurs d'écran (les étoiles seules
                    restent décoratives). */}
                <span className="flex flex-col items-start pl-2">
                  <span className="flex items-center gap-0.5">
                    <span className="flex items-center gap-0.5" aria-hidden="true">
                      <EtoileAvis />
                      <EtoileAvis />
                      <EtoileAvis />
                      <EtoileAvis />
                      <EtoileAvis />
                    </span>
                    {NOTE_AVIS_FORMATTEE ? (
                      <span className="hero-avis-note ml-0.5 text-[10px] font-medium leading-none tracking-[0.02em] text-white sm:text-[11px]">
                        {NOTE_AVIS_FORMATTEE}/5
                      </span>
                    ) : null}
                  </span>
                  {/* TASK 104 (instruction propriétaire) : le texte
                      passe de « +03 apprenants témoignent » à
                      « +03 Témoignages » — plus court, il ne déborde
                      plus sous les étoiles (le texte dépassait le
                      niveau gauche et droit des cinq étoiles sur
                      mobile) ; MÊME position DESSOUS les étoiles.
                      TASK 130 (instruction propriétaire) : le nombre est
                      SYNCHRONISÉ sur les cartes de la section —
                      « +07 Témoignages » pour les sept cartes.
                      TASK 131 : le total est DÉRIVÉ de TEMOIGNAGES
                      (TEXTE_NB_AVIS) — plus aucun nombre codé en dur,
                      la synchronisation est TEMPS RÉEL. */}
                  <span className="hero-avis-text text-[10px] font-medium leading-[1.4] tracking-[0.02em] text-white sm:text-[11px]">
                    {TEXTE_NB_AVIS}
                  </span>
                </span>
              </Link>
            </div>
            {/* TASK 97 (retour propriétaire : « le titre est trop
                petit, je t'avais dit de l'augmenter ») : palier
                1,2 rem + 3,4 vw, plafond 4,5 rem (72 px — était
                4 rem) : +10 à +13 % mesurés au bureau ; l'image plus
                étroite (45 % de la colonne, comme la référence) rend
                la colonne du titre PLUS LARGE (~570 px) — le titre
                gagne deux fois : plus gros ET mieux logé. Paliers
                intermédiaires (hauteurs ≤ 860 px, tablette, bureau
                court) dans globals.css pour que le hero reste
                ENTIÈREMENT visible. */}
            {/* TASK 106 (instruction propriétaire : « augmente
                légèrement l'espace qui est entre l'image du hero et
                le titre du hero pour que le truc soit aéré et
                relax ») : mt-2 → mt-4 sur les écrans VERTICAUX —
                l'écart image→titre passe de 28 px (gap de grille
                20 + mt-2 8) à 36 px ; lg:mt-0 intact, le bureau ne
                bouge pas d'un pixel. Les paliers de compacité
                (téléphones courts) continuent d'écraser cette marge
                (margin-top: 0 dans globals.css) : la contrainte
                permanente « hero entièrement visible sans défilement »
                reste satisfaite partout. */}
            {/* TASK 109 (instruction propriétaire) : titre mobile
                LÉGÈREMENT PLUS GRAND — plancher 2 → 2,25 rem et pente
                1,2 → 1,35 rem (tous écrans verticaux ≥ 400 px ; le
                palier des téléphones étroits ≤ 400 px vit dans
                globals.css). */}
            <h1 className="t-h1 order-3 mt-4 text-white text-[length:clamp(2.25rem,1.35rem+3.4vw,4.5rem)] lg:mt-0">
              <span className="block">
                <HeroWords text="Tu comprends l&rsquo;anglais depuis des années." base={150} />
              </span>
              <span className="block">
                <HeroWords text="Mais dès qu&rsquo;il faut parler," base={430} />
                <span className="sr-only"> ta gorge se noue.</span>
              </span>
              <HeroTypewriter />
            </h1>
          </div>

          {/* ---------- Bloc visuel : plaque + image + badge nom ----------
              TASK 100 : sur MOBILE l'image est en PREMIÈRE position
              (order-1) — IMAGE → badge + titre → description → CTA.
              TASK 102 (instruction propriétaire : « Sur les écrans
              vertical, le bloque d'avis client du hero doit être
              au-dessus de l'image et non en dessous ») : le BADGE passe
              DEVANT l'image (order-1) → l'IMAGE devient order-2 — ordre
              vertical BADGE → IMAGE → TITRE → DESCRIPTION → CTA.
              Enveloppe : exactement la largeur de l'image visible — la
              plaque (-inset-3) et le badge nom se réfèrent à l'IMAGE
              elle-même (le bloc d'avis vit désormais AU-DESSUS DE
              L'IMAGE sur les écrans verticaux, AU-DESSUS DU TITRE au
              bureau). Classe hero-visual : cible des paliers de
              compacité (globals.css). */}
          <div className="hero-visual order-2 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-3">
            {/* hero-wrap — w-full sur mobile/tablette (pleine largeur de
                colonne) ; au BUREAU, la largeur est plafonnée par la
                HAUTEUR d'écran disponible (règle #hero .hero-wrap dans
                globals.css) : la photo garde TOUJOURS son ratio, entre
                entière et reste ENTIÈREMENT visible sans défilement
                quelle que soit la hauteur d'écran. Les paliers de
                compacité (globals.css) règlent SA largeur sur les petits
                écrans — la plaque et le badge suivent l'image. */}
            <div className="hero-wrap relative mx-auto w-full">
              {/* PLAQUE GRISE derrière l'image — animation 0-1 s : elle
                  surgit sur place depuis un point, en grossissant
                  subitement (rebond croissant). TASK 95 (instruction
                  propriétaire : « n'augmente pas le fond gris, augmente
                  l'image ») : FINE MARGE UNIFORME de 12 px autour de la
                  photo sur TOUS les écrans (-inset-3, même traitement que
                  le mobile) — le format carré bureau est retiré, la
                  photo GRANDE remplit sa plaque et c'est ELLE la
                  vedette, la plaque n'est qu'un mince cadre incliné
                  2,5°/3° derrière elle. */}
              <div aria-hidden="true" className="absolute -inset-3">
                <div className="hero-anim-plate h-full w-full">
                  <div className="h-full w-full rotate-[2.5deg] rounded-[2rem] bg-[#e4e4e4]/90 opacity-[0.16] sm:rotate-[3deg]" />
                </div>
              </div>

              {/* IMAGE — animation 1-2 s : elle arrive depuis la droite et
                  se pose sur la plaque. TASK 97 (retour propriétaire :
                  « l'image n'est pas centrée dans le bloc, dans le
                  placeholder — c'était centré, tu as décalé ça encore ») :
                  MÊME master net que le hero pre-launch, cadrage
                  RECENTRÉ — object-position 50 % au bureau / 65 % sur
                  mobile, EXACTEMENT les valeurs du hero de référence
                  (prelaunch-page : « 50 % en horizontal garde le visage
                  centré, 65 % conservé sur mobile où la coupe est plus
                  large ») : la personne vit AU CENTRE du cadre, comme
                  avant le décalage de la Task 96. La boîte 4:3 mobile /
                  4:5 bureau est inchangée (celle du hero pre-launch). */}
              {/* TASK 99 (retours propriétaire : « l'image est sérieusement
                  floue — corrige-moi ça » + « ajoute un zoom au survol comme
                  la référence ») :
                  (a) CAUSE RÉELLE DU FLOU, MESURÉE : le srcset se pilote par
                  la LARGEUR (sizes min(45vw,518px)) alors que la boîte est
                  PORTRAIT 4:5 — le navigateur ne chargeait que la variante
                  768w (768×432 : 432 px de HAUTEUR) pour une boîte qui
                  exige 648 px de haut → object-cover l'upsamplait de ~1,5×
                  à 2× selon le DPR → flou massif. CORRECTIF : sizes="100vw"
                  EXACTEMENT comme le hero de RÉFÉRENCE pre-launch (même
                  fichier, même boîte, même rendu net — le navigateur charge
                  désormais la variante 1672w : 1672×942, hauteur ≥ besoin,
                  downscale net à tout DPR courant) ;
                  (b) ZOOM AU SURVOL : group sur la figure + img-zoom sur
                  l'image (scale 1,04, 800 ms — règle .group:hover .img-zoom
                  existante, désactivée au tactile et en reduced-motion).
                  TASK 100 : seul le BADGE NOM « Stevens AKPOVI » vit
                  encore HORS de la figure (frère de .hero-anim-img) : il
                  ne bouge PAS quand la photo zoome — le bloc d'avis vit
                  désormais AU-DESSUS DU TITRE, dans la colonne de
                  texte, hors du zoom. */}
              {/* TASK 125 (instruction propriétaire : « les images sont très
                  très nettes ») : « sizes » suit la place RÉELLE de la
                  photo, mesurée. Sa boîte est plus haute que le format 16:9
                  du fichier : le recadrage exige 117 à 126 vw sur téléphone
                  et tablette, où « 100vw » sous-estimait de 20 % et
                  faisait parfois charger une variante plus étroite que la
                  place à couvrir (image agrandie, donc floue). De 1024 à
                  1279 px : 100 vw. Au-delà, la boîte est fixée à 1150 px :
                  inutile de télécharger plus large. */}
              <div className="hero-anim-img">
                <figure
                  className="group relative aspect-[4/3] overflow-hidden rounded-[1.25rem] border border-[#e4e4e4]/15 bg-[#232323] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.7)] lg:aspect-[4/5] lg:rounded-[1.75rem]"
                >
                  <ResponsiveImage
                    src="/assets/prelaunch/mrsteve-portrait-hero.png"
                    alt="Stevens AKPOVI, coach d'anglais et fondateur de Mr Steve English"
                    fill
                    priority
                    sizes="(min-width: 1280px) 1150px, (min-width: 1024px) 100vw, (min-width: 640px) 126vw, 120vw"
                    className="img-zoom object-cover [object-position:65%_35%] lg:[object-position:50%_35%]"
                  />
                </figure>
              </div>

              {/* TASK 103 : INSTANCE ÉPINGLÉE — mobile/tablette (< lg)
                  EXCLUSIVEMENT (instruction propriétaire : « Je veux que
                  ce bloc d'avis client soit épinglé dans l'angle
                  supérieur droit de l'image du hero… les tailles d'écran
                  vertical particulièrement et exclusivement ») :
                  position absolute top-3 right-3 (12 px du coin de
                  l'image, MÊME ancrage que le badge nom bas-droit),
                  z-10 AU-DESSUS de la photo, SANS AUCUN FOND (la boîte
                  noire est supprimée — le bloc vit dans sa couleur
                  originale comme la référence). Entrée : fondu à 2 s
                  avec le badge nom (hero-anim-name). lg:hidden au
                  bureau (l'instance de flux au-dessus du titre prend le
                  relais). Classe hero-avis : les paliers globals.css
                  compactent avatars/étoiles/texte de CETTE instance sur
                  les téléphones courts (16/12/10 px), comme avant. Ne
                  chevauche jamais le badge nom (haut-droit ↔ bas-droit).
                  TASK 104 (instructions propriétaire) : (1) FOND VERRE
                  ARRONDI — l'instance épinglée vit SUR une zone CLAIRE
                  de la photo (luminance médiane 235/255 du coin
                  haut-droit, mesurée Task 103) : le texte blanc y était
                  illisible → le bloc reçoit la MÊME recette que le
                  badge nom « Stevens AKPOVI » du bas-droit (langage
                  visuel des pastilles du site) : rounded-full +
                  bg-black/75 + backdrop-blur-sm + padding px-2 py-1 —
                  un fond effet verre semi-transparent arrondi qui
                  rend le texte lisible SANS masquer la photo ; (2) TEXTE
                  « +03 Témoignages » (plus court, ne déborde plus
                  sous les étoiles — le texte dépassait le niveau
                  gauche/droit des cinq étoiles ; devenu « +07
                  Témoignages » en Task 130 : nombre synchronisé sur les
                  SEPT cartes de la section) ; (3) PAS DE
                  CHEVAUCHEMENT DE LA TÊTE — le bloc reste épinglé au
                  coin haut-droit MAIS réorganisé en rangées pour être
                  ASSEZ ÉTROIT. TASK 131 (instructions propriétaire :
                  « les photos de profil de TOUS les témoignages
                  groupées là » + « la note d'avis à la droite des
                  cinq étoiles ») : la pastille passe en TROIS rangées
                  — rangée 1 = les SEPT portraits groupés (AvisAvatars,
                  photos + monogrammes), rangée 2 = 5 étoiles + note à
                  leur droite (NOTE_AVIS_FORMATTEE), rangée 3 = total
                  DÉRIVÉ (TEXTE_NB_AVIS) — parce que la rangée unique
                  [avatars | trait | étoiles + note] (~176 px) ET la
                  paire [avatars | trait | étoiles] + note (~160 px)
                  DÉPASSERAIENT toutes deux le budget « entièrement à
                  droite de la tête » (~131 px base) : la pastille
                  reste ÉTROITE (~103 px : la rangée étoiles+note la
                  plus large) et tient TOUJOURS à droite de la tête du
                  personnage (bbox tête mesurée dans le master source :
                  43-59 % de la largeur — la règle de QA calcule la
                  zone tête rendue via object-position et vérifie
                  l'absence d'intersection), tailles compactées par la
                  règle TASK 104 globals.css (avatars 16 px, étoiles
                  10 px, texte 9,5 px). Les rangées centrées dans la
                  pastille gardent le rangement de la référence
                  (avatars puis étoiles puis total). Le trait vertical
                  divide disparaît de CETTE instance (les rangées se
                  séparent d'elles-mêmes ; l'instance de flux au bureau
                  le conserve). */}
              <span className="hero-anim-name hero-avis absolute top-3 right-3 z-10 lg:hidden">
                <Link
                  href="#temoignages"
                  className="hero-avis-link flex w-fit flex-col items-center gap-0.5 rounded-full bg-black/75 px-2 py-1 text-white backdrop-blur-sm"
                  onClick={() => {
                    /* TASK 130 : scroll garanti à CHAQUE clic (un clic
                       répété ne redéclenche pas la navigation d'ancre
                       native) — voir l'instance de flux au bureau. */
                    document.getElementById("temoignages")?.scrollIntoView();
                  }}
                >
                  {/* TASK 131 — Rangée 1 : les portraits des SEPT
                      témoins groupés (photos publiées + monogrammes,
                      DÉRIVÉS de TEMOIGNAGES — AvisAvatars) — rangée
                      propre, sans trait vertical ni padding : la
                      pastille étroite dégagée de la tête. */}
                  <span className="flex -space-x-1.5">
                    <AvisAvatars />
                  </span>
                  {/* TASK 131 — Rangée 2 : 5 étoiles + NOTE à leur
                      droite (moyenne VRAIE des notes, format FR,
                      synchronisée temps réel) — les étoiles restent
                      décoratives (aria-hidden), la note lisible aux
                      lecteurs d'écran. */}
                  <span className="flex items-center gap-0.5">
                    <span className="flex items-center gap-0.5" aria-hidden="true">
                      <EtoileAvis />
                      <EtoileAvis />
                      <EtoileAvis />
                      <EtoileAvis />
                      <EtoileAvis />
                    </span>
                    {NOTE_AVIS_FORMATTEE ? (
                      <span className="hero-avis-note ml-0.5 text-[10px] font-medium leading-none tracking-[0.02em] text-white sm:text-[11px]">
                        {NOTE_AVIS_FORMATTEE}/5
                      </span>
                    ) : null}
                  </span>
                  {/* Rangée 3 : total DÉRIVÉ de la section (TEXTE_NB_AVIS,
                      Task 130 synchronisé → Task 131 temps réel : plus
                      aucun nombre codé en dur) SOUS les étoiles, centré
                      dans la pastille — ne déborde ni à gauche ni à
                      droite (retour propriétaire Task 104), reste
                      lisible sur le fond verre. Classe hero-avis-text :
                      cible des paliers de compacité (globals.css). */}
                  <span className="hero-avis-text text-[10px] font-medium leading-[1.4] tracking-[0.02em] text-white sm:text-[11px]">
                    {TEXTE_NB_AVIS}
                  </span>
                </Link>
              </span>

              {/* Mention épinglée « Stevens AKPOVI » (coin bas-droit) —
                  apparition en fondu à 2 s, avec point vert + halo. */}
              <span className="hero-anim-name absolute bottom-3 right-3 z-10">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-medium leading-none text-white backdrop-blur-sm">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#22c55e] shadow-[0_0_8px_rgba(34,197,94,0.95)]"
                    aria-hidden="true"
                  />
                  <span>Stevens AKPOVI</span>
                </span>
              </span>

            </div>
          </div>

          {/* ---------- Texte bas : sous-titre, CTA, ligne programme
              (bureau : colonne gauche, rangée 2 — TASK 97 : collé SOUS
              le titre grâce aux rangées [auto_1fr] ; mobile : APRÈS le
              titre — TASK 100 : ordre IMAGE → badge + TITRE →
              DESCRIPTION + CTA, espacements garantis image→titre,
              titre→description, description→CTA ; TASK 102 : ordre-4,
              le badge vit désormais AVANT l'image sur les écrans
              verticaux).
              lg:relative + lg:z-10 : voir bloc titre — le texte reste
              au-dessus du débord gauche de la plaque carrée.
              TASK 94 : classes hero-bas / hero-desc — cibles des
              paliers de compacité (globals.css). ---------- */}
          <div className="hero-bas order-4 mt-3 lg:relative lg:z-10 lg:col-start-1 lg:row-start-2 lg:mt-0 lg:self-start">
            {/* Sous-titre (instruction propriétaire) — délais recalés
                sur la cascade du titre (qui court jusqu'à ~1 120 ms).
                TASK 102 (instruction propriétaire) : formulation
                exacte demandée — « En 03 mois chrono, je transforme
                ton anglais débutant en anglais que tu oses vraiment
                parler avec confiance. » (voix « je » du coach, cible
                « anglais débutant », promesse « chrono »).
                TASK 126 (instruction propriétaire) : nouvelle
                formulation dictée — « En 90 Jours Chrono, je
                transforme ton anglais actuel en anglais que tu oses
                vraiment parler avec confiance. » (horizon « 90
                Jours Chrono », cible « anglais actuel »). */}
            <p
              className="hero-line hero-desc t-body max-w-xl text-white/85"
              style={{ animationDelay: "700ms" }}
            >
              En 90 Jours Chrono, je transforme ton anglais actuel en
              anglais que tu oses vraiment parler avec confiance.
            </p>
            {/* TASK 106 (instruction propriétaire : « il faut
                augmenter l'espace qui est entre la description du
                hero et le CTA du hero. C'est trop coincé ») : mt-6 →
                mt-9 sur les écrans VERTICAUX — l'écart
                description→CTA passe de 24 px à 36 px (le rythme
                aéré de la référence, gap-y clamp(1.25rem,2vw,
                2.25rem)) ; lg:mt-[clamp(0.625rem,2vw,1.4rem)] intact
                — le bureau ne bouge pas. Les paliers de compacité
                (téléphones courts) restent inchangés : la marge y
                est écrasée (8/6 px) pour la contrainte « hero
                entièrement visible ». */}
            {/* TASK 116 (instruction propriétaire) : « le texte du CTA du
                hero doit être uniquement sur une ligne. Le texte, je veux
                m'inscrire maintenant, doit être uniquement en une ligne,
                que ce soit sur mobile » — le libellé ne peut plus rompre ;
                sur les écrans les plus étroits le bouton se resserre pour
                le garder sur sa ligne (règle #hero .hero-cta .btn dans
                globals.css). */}
            <div className="hero-line hero-cta mt-9 lg:mt-[clamp(0.625rem,2vw,1.4rem)]" style={{ animationDelay: "880ms" }}>
              <span data-wa-cta className="inline-flex">
                <CtaButton href="/inscription">{CTA_LABELS.hero}</CtaButton>
              </span>
            </div>
            {/* Ligne programme sous le CTA (instruction propriétaire) —
                classe hero-caption : cible des paliers de compacité
                (globals.css, téléphones courts). */}
            <p
              className="hero-line hero-caption t-caption mt-4 lg:mt-[clamp(0.5rem,1.6vw,1.25rem)] text-white/75"
              style={{ animationDelay: "1040ms" }}
            >
              {OFFRE.resumeSousCta}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* — Problème + Agitation : fond noir plein, sobre. La carte FOMO
     (« quelqu'un d'autre postule ») a été RETIRÉE (instruction
     propriétaire : plus de FOMO/urgence artificielle) et remplacée par
     une urgence strictement ÉTHIQUE, ancrée dans la situation du
     prospect — pas de faux compte à rebours, pas de rareté inventée. — */
/* — Coût de l'inaction — URGENCE ÉTHIQUE (instruction propriétaire :
            l'urgence vient de la situation du prospect, jamais d'un
            artifice). En CARTE sombre encadrée (instruction propriétaire :
            même langage que l'ancienne carte « quelqu'un d'autre postule »).
            Composant partagé (voir carte-inaction.tsx) : également rendu
            dans le footer de TOUTES les pages (Task 27). — */

function ProblemeAgitation() {
  return (
    <section className="on-dark relative overflow-hidden bg-black text-white">
      {/* Task 29 (instruction propriétaire) : la carte « Le coût de
          l'inaction » (bas de section, pleine largeur) passe en VERRE
          TRANSPARENT — nappes franches posées derrière elle (leçon
          Task 27 : leur traversée translucide signale le verre). Le
          CENTRE de chaque nappe doit siéger DANS la carte : un
          radial-gradient CSS est déjà transparent à ~62 % du rayon
          farthest-corner (~210 px) — bottom négatif pour descendre
          les cœurs de lueur au niveau de la carte. Sur fond noir, le
          bleu est PLUS CLAIR (96,110,190) pour transparaître. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-2rem] left-[6rem] h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,rgba(255,26,26,0.32)_0%,transparent_62%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-2rem] right-[6rem] h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgba(96,110,190,0.30)_0%,transparent_62%)] blur-2xl"
      />
      <Container className="relative py-12 lg:py-24">
        {/* Section Problème */}
        <Reveal>
          <Prose>
            <Eyebrow className="text-white/75">
              Le blocage que tu connais trop bien
            </Eyebrow>
            <h2 className="t-h2 mt-4 text-white">
              Ce n&apos;est pas ton niveau qui bloque. C&apos;est ta bouche.
            </h2>
            <p className="t-body text-white/85">
              Tu lis un email en anglais sans problème. Tu comprends un film
              sans sous-titres. Mais dès qu&apos;il faut répondre à l&apos;oral
              — en réunion, à l&apos;oral d&apos;un examen, en voyage, face à un
              anglophone — les mots restent coincés. Tu réfléchis trop. Tu as
              peur de l&apos;erreur. Et le silence devient plus confortable que
              la phrase.
            </p>
          </Prose>
        </Reveal>

        {/* Section Agitation — image PROBLEME-01 à gauche, texte du
            bloc aligné à droite (instruction propriétaire). Mobile :
            image puis texte, empilés. */}
        <div className="mt-16 grid items-center gap-10 lg:mt-24 lg:grid-cols-[minmax(0,25rem)_minmax(0,42rem)] lg:justify-between lg:gap-12">
          <Reveal variant="left">
            {/* Image — à gauche du texte (apprenante bloquée, feuille
                froissée : l'agitation du problème) */}
            <div className="group relative mx-auto w-full max-w-[25rem] overflow-hidden rounded-[12px] lg:mx-0">
              {/* TASK 125 (instruction propriétaire : « les images doivent
                  s'afficher très rapidement ») : cette image ouvre la
                  section juste sous le hero. Elle est demandée dès la
                  lecture de la page (chargement direct, priorité basse :
                  elle ne devance ni les styles ni les scripts) au lieu
                  d'attendre que le défilement la révèle. « sizes » suit
                  sa largeur réelle : 92 vw sur téléphone, 400 px à partir
                  de 440 px. */}
              <ResponsiveImage
                src="/assets/PROBLEME-01.webp"
                alt="Apprenante démotivée : menton posé sur la main devant ses livres de grammaire anglaise, feuille froissée sur le bureau"
                width={900}
                height={1125}
                sizes="(min-width: 440px) 400px, 92vw"
                className="img-zoom h-auto w-full"
                loading="eager"
                fetchPriority="low"
              />
            </div>
          </Reveal>

          {/* Texte — positionné à droite de l'image */}
          <Reveal variant="right" delay={120}>
            <Prose>
              {/* Deux temps, deux titres (instruction propriétaire) :
                  le constat d&apos;abord, puis la conséquence. */}
              <h2 className="t-h2 text-white">
                Et pendant ce temps, ton projet attend.
              </h2>
              <p className="t-body text-white/85">
                Un poste qui exige l&apos;anglais. Un examen qui approche. Un
                voyage que tu repousses parce que tu as peur de ne pas savoir
                répondre à une simple question. Étudiant, professionnel, futur
                voyageur — peu importe ton objectif, il attend que tu sois capable
                de parler. Chaque mois qui passe sans progrès, c&apos;est cet
                objectif qui se rapproche sans que tu sois prêt.
              </p>
              <h2 className="t-h2 mt-12 text-white">
                Puis quelqu&apos;un d&apos;autre postule.
              </h2>
              <p className="t-body text-white/85">
                Quelqu&apos;un qui ose parler — même imparfaitement — passe
                l&apos;entretien, décroche le poste, signe le client, part
                travailler à l&apos;étranger. Ton blocage ne coûte pas seulement
                de la frustration : il te coûte des opportunités que tu ne
                verras même jamais passer. Et chaque mois qui passe éloigne un
                peu plus les prochaines.
              </p>
            </Prose>
          </Reveal>
        </div>

        {/* Coût de l'inaction — URGENCE ÉTHIQUE en carte (instruction
            propriétaire : le moment d'affirmation prend le même langage
            visuel que l'ancienne carte « quelqu'un d'autre postule »). */}
        <Reveal variant="zoom" className="mt-16 lg:mt-24">
          <CarteUrgenceEthique />
        </Reveal>
      </Container>
    </section>
  );
}

/* — Solution : retour au blanc. Le fond passe du noir au blanc
     par fondu 500ms à l'entrée dans le viewport. Card avec le chiffre
     clé 98 % en noir, image METHOD-01 À DROITE du bloc contenu, à la
     MÊME HAUTEUR que lui (instruction propriétaire). Offre unique :
     plus aucune mention de format multiples. — */
function Solution() {
  return (
    <section
      id="methode"
      className="relative scroll-mt-20 overflow-hidden bg-white lg:scroll-mt-24"
    >
      <DarkFadeOverlay />
      {/* Limite de section oblique (instruction propriétaire) :
          24 px mobile / 32 px desktop, sous le voile dark-fade. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 block h-6 w-full lg:h-8"
      >
        <polygon points="0,0 100,0 0,100" fill="#000000" />
      </svg>
      {/* Task 29 (instruction propriétaire) : la carte qui enveloppe le
          contenu texte « Ma méthode » passe en VERRE TRANSPARENT — les
          nappes de couleur doivent TRAVERSER LE CŒUR de la carte large
          (leçon Task 27 : c'est leur traversée translucide qui signale
          le verre, pas le voile seul).
          Task 36 (retour propriétaire) : la nappe NAVY du bas (tache
          grise perceptible au bottom center de la section) est
          RETIRÉE — ne reste que la nappe rouge du haut-gauche. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 top-[6rem] h-[38rem] w-[38rem] rounded-full bg-[radial-gradient(circle,rgba(255,26,26,0.32)_0%,transparent_62%)] blur-2xl"
      />
      <Container className="relative py-12 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,46rem)_minmax(0,22rem)] lg:items-stretch lg:justify-center lg:gap-12">
          {/* Bloc contenu (à gauche de l'image) */}
          <Reveal variant="left">
            <div className="glass-card card-hover p-6 md:p-10 lg:p-12">
              <Eyebrow>Ma méthode</Eyebrow>
              <h2 className="t-h2 mt-4 text-black">
                Une méthode que j&apos;adapte à toi, séance après séance.
              </h2>
              <p className="t-body mt-6">
                Je ne suis pas un programme figé. J&apos;ajuste chaque séance à
                ce que tu as réellement compris — pas à ce qui était prévu sur
                le papier.
              </p>
              <p className="t-body mt-4">
                Résultat : Après quelques semaines, le changement ne se mesure
                plus seulement dans ce que tu connais, mais dans ce que tu oses
                enfin faire. Répondre sans préparer chaque phrase. Trouver tes
                mots sans paniquer. Continuer une conversation même quand ton
                anglais n&apos;est pas parfait. C&apos;est à ce moment-là que
                l&apos;anglais commence réellement à devenir une langue que tu
                utilises — et plus seulement une matière que tu étudies.
              </p>
              <p className="t-body mt-4">
                Je t&apos;accompagne en ligne, pendant trois mois, avec un
                objectif clair : que tu parles anglais avec confiance, dans
                ton domaine, pour ton objectif à toi.
              </p>

              {/* Chiffre clé — noir pur sur fond blanc, jamais en rouge (DA §5) */}
              {/* TASK 113 (instruction propriétaire) : à la DROITE du
                  texte « 98 % de mes débutants absolus commencent à
                  s'exprimer après un mois de coaching », un bouton
                  CTA « S'inscrire » TOTALEMENT À DROITE, dans l'angle
                  inférieur droit de la carte.
                  TASK 116 (instruction propriétaire) : « sur desktop, le
                  bouton de cette section doit obligatoirement être
                  totalement à droite du texte "de mes débutants absolus
                  commencent à s'exprimer après un mois de coaching" et
                  non en dessous de lui ». La rangée repassait à la ligne
                  sur tous les écrans : il manquait une vingtaine de px
                  (≈ 660 px nécessaires pour 638 px de contenu de carte à
                  partir de 1280 px). À partir de 768 px, la rangée ne
                  repasse plus à la ligne : le texte se resserre (deux
                  lignes) et le bouton reste dans l'angle droit. Sur
                  téléphone, la rangée garde son empilement actuel (le
                  texte n'a pas la place de se serrer davantage). */}
              <div className="mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-grey-line pt-8 md:flex-nowrap">
                <div className="flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-2 md:flex-nowrap">
                  <Reveal as="p" variant="pop" delay={180} className="t-stat shrink-0 text-black">
                    <CountUp value={98} />
                    <span className="t-stat-unit"> %</span>
                  </Reveal>
                  <p className="max-w-[22rem] text-[0.9375rem] leading-snug text-grey-mid">
                    {/* TASK 107 (instruction propriétaire) : « commencent
                        à s'exprimer » — même formulation que la partie
                        Preuve. */}
                    de mes débutants absolus commencent à s&apos;exprimer
                    après un mois de coaching
                  </p>
                </div>
                <span data-wa-cta className="inline-flex shrink-0">
                  <CtaButton href="/inscription">S&apos;inscrire</CtaButton>
                </span>
              </div>
            </div>
          </Reveal>

          {/* Image METHOD-01 — même hauteur que le bloc à sa gauche sur
              desktop (lg:h-full + object-cover 60 %). Mobile : 2:3.
              TASK 125 (instruction propriétaire) : demandée dès la
              lecture de la page, comme PROBLEME-01 (chargement direct,
              priorité basse). « sizes » suit sa largeur réelle — 352 px
              sur téléphone et tablette, 605 px de 1024 à 1279 px, 475 px
              au-delà. L'ancienne valeur fixe (352 px) faisait charger la
              variante 768 px pour un besoin allant jusqu'à 1206 px sur
              un écran de densité 2 : l'image était agrandie, donc floue. */}
          <Reveal variant="right" delay={120}>
            <div className="group relative mx-auto aspect-[2/3] w-full max-w-[22rem] overflow-hidden rounded-[12px] lg:mx-0 lg:aspect-auto lg:h-full">
              <ResponsiveImage
                src="/assets/METHOD-01.webp"
                alt="Apprenante souriante en pleine séance de coaching d'anglais en ligne, concentrée sur son écran — tasse « Small Steps Big Progress » posée sur le bureau"
                fill
                sizes="(min-width: 1024px) and (max-width: 1279.98px) 605px, (min-width: 1280px) 475px, 352px"
                className="img-zoom object-cover object-[60%_center]"
                loading="eager"
                fetchPriority="low"
              />
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

/* — « POURQUOI ÇA NE MARCHAIT PAS AVANT » (instruction propriétaire :
     l'ancienne section « Comment ça marche » devient le traitement des
     anciennes méthodes). QUATRE cartes image de fond + texte overlay :
     applications, cours traditionnels (visuels PROVISOIRES en attente
     des images du propriétaire), grammaire seule, méthode vivante.
     Cartes COMPACTES (instruction propriétaire : hauteur réduite) et
     descriptions VRAIMENT percutantes — pas une phrase jetée. — */
const ANCIENNES_METHODES = [
  {
    image: "/assets/METHODE-02-applications.webp",
    alt: "Apprenant seul chez lui, le regard fatigué, devant une application d'anglais sur son téléphone : personne pour le faire parler",
    eyebrow: "Les applications",
    titre: "Des badges, pas des mots.",
    texte:
      "Des mois de séries de mots, de badges dorés, de scores parfaits. Et le jour où quelqu'un te parle en vrai ? Le silence. Taper sur un écran n'a jamais débloqué une bouche : tu révises, tu mémorises… et tu ne parles toujours pas.",
  },
  {
    image: "/assets/METHODE-02-traditionnel.webp",
    alt: "Salle de classe traditionnelle : le professeur écrit des règles de grammaire au tableau, les apprenants copient passivement",
    eyebrow: "Les cours traditionnels",
    titre: "Trois minutes de parole par heure.",
    texte:
      "Le professeur parle, le tableau se remplit, tu recopies. Sur soixante minutes de cours, tu parles trois minutes — parfois moins. Tu paies pour écouter quelqu'un d'autre parler anglais. Des années comme ça, et le blocage est toujours là.",
  },
  {
    image: "/assets/METHODE-01-rigide.webp",
    alt: "Homme pensif face à ses livres de grammaire anglaise — feuilles froissées sur le bureau, affiche « Discipline » : l'étude rigide qui ne fait pas parler",
    eyebrow: "La grammaire seule",
    titre: "La théorie ne parle pas.",
    texte:
      "Tu connais les règles sur le bout des doigts. Mais face à un anglophone, aucune règle ne vient à ta rescousse. Personne n'a jamais appris à parler en relisant des tableaux de conjugaison — comme personne n'a appris à nager dans un livre.",
  },
  {
    image: "/assets/METHODE-01-fluide.webp",
    alt: "Femme souriante en séance de coaching d'anglais en visioconférence — casque sur les oreilles, lumière chaude : la pratique vivante qui débloque la parole",
    eyebrow: "La méthode vivante",
    titre: "Ici, tu parles. Dès la première séance.",
    texte:
      "Pas de badge à collectionner, pas de tableau à recopier : tu parles dès la première séance, à ton niveau, sur tes vraies situations. On pratique, on corrige, on répète — jusqu'à ce que parler devienne un réflexe.",
  },
];

/* TASK 113 (instruction propriétaire) : « On avait bien le design des
   cartes, très bien. Comme le design du journal… je t'avais dit de
   simplement supprimer l'arrière-fond bleu qui est derrière, ainsi
   que le titre journal, etc., et de maintenir le style des cartes…
   ramène ça à son état. » — les quatre méthodes redeviennent les
   DOUBLES PAGES DU JOURNAL (photo sur toute la double page), SANS la
   scène bleu nuit ni le bloc de titre.
   TASK 114 (instruction propriétaire) : « les textes qui sont affichés
   sous forme de papier déchiré sur les cartes, je ne veux pas… comme
   ils l'étaient avant » — PLUS DE NOTES PAPIER : eyebrow, titre et
   texte sont affichés directement sur la carte (composant
   MethodesJournal), à la présentation d'origine des quatre cartes. */
const JOURNAL_SPREADS: MethodeSpread[] = ANCIENNES_METHODES.map((carte) => ({
  id: carte.eyebrow,
  image: carte.image,
  alt: carte.alt,
  eyebrow: carte.eyebrow,
  titre: carte.titre,
  texte: carte.texte,
}));

function PourquoiCaMarchaitPas() {
  return (
    <Section>
      {/* Trait de séparation court (instruction propriétaire) : 112 px,
          centré verticalement dans l'espace inter-sections (compensé
          par le margin-bottom équivalent — seul le trait bouge). */}
      <div
        aria-hidden="true"
        className="mx-auto -mt-12 mb-12 h-[3px] w-28 bg-black lg:-mt-24 lg:mb-24"
      />
      <Container>
        <Reveal>
          <Prose>
            <Eyebrow>Pourquoi ça ne marchait pas avant</Eyebrow>
            <h2 className="t-h2 mt-4 text-black">
              Ce que tu as déjà essayé ne pouvait pas te faire parler.
            </h2>
            <p className="t-body">
              Ce n&apos;est pas ta faute : ces méthodes n&apos;ont simplement
              pas été conçues pour débloquer ta prise de parole. Voici
              pourquoi — et ce qui change ici.
            </p>
          </Prose>
        </Reveal>

        {/* TASK 113 (instruction propriétaire : « ramène ça à son
            état ») : RESTAURATION DU DESIGN DU JOURNAL — les quatre
            doubles pages du journal (photo pleine page, pliage 3D)
            SANS le fond bleu de scène et SANS le bloc de titre
            « Journal des méthodes essayées / 08 pages » ; en bas les
            deux boutons de navigation + la numérotation 1/4.
            TASK 114 : textes affichés SUR la carte comme avant le
            design « papier déchiré » ; taille du journal +50 % —
            plus de prop `height`, la scène suit la double page. */}
        <Reveal variant="zoom" className="mt-10 lg:mt-14">
          <MethodesJournal spreads={JOURNAL_SPREADS} className="mx-auto" />
        </Reveal>
      </Container>
    </Section>
  );
}

/* — Comment se déroule l'accompagnement (méthode) — texte à gauche,
     scène 3D « microphone tech » à droite. Fond commun sombre (radial
     studio étendu à toute la section). OFFRE UNIQUE : plus de version
     2 mois, plus de choix individuel/groupe, plus de carte « places
     limitées » (rareté retirée — instruction propriétaire). — */
function Accompagnement() {
  return (
    <Section className="on-dark relative overflow-hidden bg-[radial-gradient(120%_85%_at_50%_78%,#1b1b1f_0%,#0c0c0e_52%,#050506_100%)] text-white lg:bg-[radial-gradient(120%_85%_at_70%_20%,#1b1b1f_0%,#0c0c0e_52%,#050506_100%)]">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          {/* TASK 126-1 : colonne texte de référence — le 3D mesure
              la hauteur de CETTE colonne (eyebrow + titre +
              description + bouton) et la reproduit exactement.
              data-mic-text-col marque la cible du mesurage. */}
          <div className="mic-text-col">
            {/* TASK 89 : variantes directionnelles comme le pre-launch —
              colonne texte à gauche → "left". */}
          <Reveal variant="left">
              <Prose>
                <h2 className="t-h2 text-white">
                  Trois mois. Trois séances par semaine. Une transformation.
                </h2>
                {/* TASK 126 (instruction propriétaire) : le premier
                    paragraphe (« Le programme dure 03 mois, à raison de
                    03 séances de 1h30 par semaine. C&apos;est le rythme
                    qui a mené un apprenant jusqu&apos;à l&apos;expatriation
                    professionnelle — un rythme qui installe l&apos;anglais
                    dans ton quotidien, sans le laisser retomber entre
                    deux séances. ») est SUPPRIMÉ. La description de la
                    section commence désormais directement au paragraphe
                    « Chaque séance est une vraie prise de parole… ». */}
                <p className="t-body text-white/85">
                  Chaque séance est une vraie prise de parole : des
                  conversations inspirées de situations réelles, des
                  corrections personnalisées au bon moment, un travail sur ta
                  prononciation. Et entre les séances, des exercices courts
                  prolongent la progression. Puis, à l&apos;issue des 03 mois,
                  chaque apprenant ayant complété le programme reçoit un
                  certificat de fin de programme.
                </p>
                {/* Task 50 (recommandation expert marketing) : la limite
                    de cohorte est introduite APRÈS la présentation du
                    programme — capacité RÉELLE (10 places), pas une
                    urgence artificielle.
                    TASK 107 (instruction propriétaire) : le paragraphe
                    « Le résultat dépend d&apos;une chose… » est SUPPRIMÉ et
                    la limite de cohorte est reformulée telle que dictée.
                    TASK 111 (instruction propriétaire) : RÉORDONNANCEMENT
                    dicté — la phrase du certificat vit désormais en fin
                    du 2e paragraphe, et le paragraphe de la limite de
                    cohorte devient le DERNIER de la section. */}
                <p className="t-body text-white/85">
                  C&apos;est aussi pour cette raison que la cohorte est
                  volontairement limitée à {OFFRE.places} apprenants pour un
                  suivi personnalisé pour chacun.
                </p>
              </Prose>
            </Reveal>

            {/* TASK 109 (instruction propriétaire) : le trait horizontal
                marquant les trois mois (points Mois 1/2/3) et le bloc
                « Certificat de fin de programme » sont SUPPRIMÉS de cette
                section — la phrase dictée vit désormais dans le paragraphe
                ci-dessus, et la carte « Prix de lancement » de la section
                De COMPRENDRE à PARLER™ garde son propre résumé. */}

            <Reveal variant="left" className="mt-12">
              <span data-wa-cta className="inline-flex">
                <CtaButton href="/inscription">
                  {CTA_LABELS.accompagnement}
                </CtaButton>
              </span>
              {/* Ligne programme sous le CTA (instruction propriétaire) */}
              <p className="t-caption mt-4 text-white/70">
                {OFFRE.resumeSousCta}
              </p>
            </Reveal>
          </div>

          {/* Scène 3D — chargée à l'approche du viewport uniquement.
              TASK 126 (instruction propriétaire) : le 3D doit avoir
              EXACTEMENT la hauteur de l'ensemble du contenu texte de
              gauche (eyebrow de section, titre, description, bouton —
              tout). Le ratio 4/5 figé est remplacé par un mesurage
              JS : au montage, puis à chaque redimensionnement, la
              hauteur de la colonne texte est lue et posée comme
              hauteur du conteneur 3D. Voir Task126SceneHeight et
              globals.css (.mic-scene-match). */}
          <Reveal variant="right" delay={120}>
            <MicrophoneScene className="mic-scene-match mx-auto max-w-[30rem] lg:max-w-none" />
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}

/* — « AVANT → APRÈS » (instruction propriétaire) : comparaison visuelle
     très forte, deux cartes plein image avec texte en overlay. Images
     PROVISOIRES (en attente des visuels du propriétaire) : PROBLEME-01
     pour l'avant, METHOD-01 pour l'après. Flèche de transformation au
     centre sur desktop. — */
const AVANT = [
  "Je comprends mais je n'arrive pas à répondre.",
  "Je cherche mes mots.",
  "J'ai peur de faire des erreurs.",
  "Je traduis dans ma tête.",
  "Je manque de confiance.",
];

const APRES = [
  "Je prends la parole plus facilement.",
  "Je construis mes phrases plus naturelment.",
  "Je comprends mieux les conversations.",
  "Je fais moins de traductions mentales.",
  "Je parle avec davantage de confiance.",
];

function AvantApres() {
  return (
    <Section>
      <Container>
        <Reveal>
          <Prose className="mx-auto max-w-[42rem] text-center">
            <Eyebrow>La transformation</Eyebrow>
            {/* TASK 126 (instruction propriétaire) : le titre de la
                section passe de « Avant le programme. Après le
                programme. » à « Avant/Après le programme. » */}
            <h2 className="t-h2 mt-4 text-black">
              Avant/Après le programme.
            </h2>
            <p className="t-body">
              Le même apprenant, trois mois d&apos;écart — la différence
              entre comprendre l&apos;anglais et oser le parler.
            </p>
          </Prose>
        </Reveal>

        <div className="mt-10 grid items-stretch gap-6 lg:mt-14 lg:grid-cols-[1fr_auto_1fr] lg:gap-4">
          {/* AVANT */}
          <Reveal variant="left">
            <figure className="group relative h-full min-h-[26rem] overflow-hidden rounded-[12px]">
              {/* TASK 125 (instruction propriétaire) : « sizes » suit la
                  place réelle de l'image dans sa figure (hauteur minimale
                  de 26 rem sur téléphone, trois colonnes à partir de
                  1024 px, largeur de colonne fixe au-delà de 1280 px).
                  L'ancienne valeur (180 vw) faisait charger l'original
                  900 px (86 Ko) pour 333 à 374 px affichés. */}
              <ResponsiveImage
                src="/assets/PROBLEME-01.webp"
                alt="Apprenante bloquée : menton posé sur la main devant ses livres, feuille froissée — l'anglais compris mais pas parlé"
                fill
                sizes="(min-width: 1280px) 545px, (min-width: 1024px) 44vw, (min-width: 768px) 97vw, 105vw"
                className="img-zoom object-cover [filter:grayscale(35%)]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/70 to-black/25"
              />
              <figcaption className="absolute inset-x-0 bottom-0 p-6 [text-shadow:0_1px_12px_rgba(0,0,0,0.5)] md:p-8">
                <p className="font-display text-[1.375rem] font-medium text-white/90">
                  AVANT
                </p>
                <ul className="mt-4 space-y-2.5">
                  {AVANT.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-white/60"
                      />
                      <span className="t-body text-white/90">{item}</span>
                    </li>
                  ))}
                </ul>
              </figcaption>
            </figure>
          </Reveal>

          {/* Flèche de transformation (desktop) — horizontale,
              de la carte AVANT (gauche) vers la carte APRÈS (droite). */}
          <div
            aria-hidden="true"
            className="hidden items-center justify-center lg:flex"
          >
            <svg width="44" height="24" viewBox="0 0 44 24" fill="none">
              <path
                d="M2 12 C 16 12, 28 12, 40 12 M34 5 C 36.5 8, 38.5 10, 40.5 12 C 38.5 14, 36.5 16, 34 19"
                stroke="#000000"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* TASK 111 (instruction propriétaire) : sur MOBILE et
              TABLETTE (affichage VERTICAL des deux cartes), une FLÈCHE
              VERTICALE est posée ENTRE la carte AVANT et la carte
              APRÈS — elle pointe VERS LE BAS, vers la carte APRÈS en
              dessous, exactement comme la flèche horizontale de
              gauche → droite du bureau. Cachée ≥ lg (le bureau garde
              sa flèche horizontale centrale). */}
          <div
            aria-hidden="true"
            className="flex items-center justify-center py-1 lg:hidden"
          >
            <svg width="24" height="44" viewBox="0 0 24 44" fill="none">
              <path
                d="M12 2 C 12 16, 12 28, 12 40 M5 34 C 8 36.5, 10 38.5, 12 40.5 C 14 38.5, 16 36.5, 19 34"
                stroke="#000000"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* APRÈS */}
          <Reveal variant="right" delay={120}>
            <figure className="group relative h-full min-h-[26rem] overflow-hidden rounded-[12px]">
              {/* TASK 125 (instruction propriétaire) : cette photo au
                  format paysage remplit une figure plus haute qu'elle —
                  sa place réelle est fixée par la hauteur (740 px, 952 px
                  entre 768 et 1023 px), pas par la largeur de la colonne.
                  L'ancienne valeur (44 vw au bureau) ne donnait que 563 px :
                  le fichier était agrandi d'un tiers. */}
              <ResponsiveImage
                src="/assets/prelaunch/prelaunch-final-cta.png"
                alt="Apprenante enthousiaste devant son ordinateur — l'anglais qu'on ose parler"
                fill
                sizes="(min-width: 768px) and (max-width: 1023.98px) 952px, 740px"
                className="img-zoom object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/70 to-black/25"
              />
              <figcaption className="absolute inset-x-0 bottom-0 p-6 [text-shadow:0_1px_12px_rgba(0,0,0,0.5)] md:p-8">
                <p className="font-display text-[1.375rem] font-medium text-white">
                  APRÈS
                </p>
                <ul className="mt-4 space-y-2.5">
                  {APRES.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <IconCheck className="mt-0.5 text-white" fg="#000000" />
                      <span className="t-body text-white">{item}</span>
                    </li>
                  ))}
                </ul>
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}

/* — « CE QUE TU ACHÈTES VRAIMENT » (instruction propriétaire) : ne pas
     présenter des cours, présenter la TRANSFORMATION. Les 10 axes du
     programme en grille de checks. — */
const AXES_PROGRAMME = [
  "Pratique orale régulière",
  "Conversations réelles",
  "Corrections personnalisées",
  "Prononciation",
  "Vocabulaire utile",
  "Compréhension orale",
  "Construction des phrases",
  "Confiance à l'oral",
  "Accompagnement personnalisé",
  "Exercices entre les séances",
];

function CeQueTuAchetes() {
  return (
    <Section className="bg-grey-soft">
      <Container>
        <Reveal>
          <Prose className="mx-auto max-w-[46rem] text-center">
            {/* TASK 113 (instruction propriétaire) : « Ce que tu
                achètes vraiment » → « Ce que tu OBTIENS vraiment ». */}
            <Eyebrow>Ce que tu obtiens vraiment</Eyebrow>
            <h2 className="t-h2 mt-4 text-black">
              Tu n&apos;achètes pas 03 mois de cours d&apos;anglais.
            </h2>
            <p className="t-body">
              Tu investis dans ta capacité à communiquer en anglais avec
              plus de confiance — une compétence qui reste avec toi bien
              après le programme, dans ton travail, tes études, tes voyages
              et ta vie personnelle.
            </p>
          </Prose>
        </Reveal>

        <div className="mx-auto mt-10 grid max-w-[52rem] gap-x-10 gap-y-4 sm:grid-cols-2 lg:mt-14">
          {AXES_PROGRAMME.map((axe, i) => (
            <Reveal key={axe} delay={(i % 2) * 80}>
              <div className="flex items-start gap-3 border-b border-grey-line pb-4">
                <IconCheck className="mt-0.5 text-black" />
                <span className="t-body text-black">{axe}</span>
              </div>
            </Reveal>
          ))}
        </div>

        {/* TASK 113 (instruction propriétaire) : « je veux que tu
            ajoutes un CTA dans cette session également — bien stylé,
            bien animé, avec effet de balayage lumineux, comme les
            autres » : bouton CTA rouge standard (reflet périodique
            .btn-primary::after), centré sous les axes. */}
        <Reveal className="mt-10 text-center lg:mt-12">
          <span data-wa-cta className="inline-flex">
            <CtaButton href="/inscription">
              {CTA_LABELS.accompagnement}
            </CtaButton>
          </span>
        </Reveal>
      </Container>
    </Section>
  );
}

/* — SECTION TÉMOIGNAGES — TASK 109 (instruction propriétaire) : la
     section est DÉPLACÉE APRÈS « Ce qui est inclus », son design est
     REFAIT sur le modèle stagger-testimonials (pile de cartes décalées
     en octogone, carte centrale en vedette sur fond noir, boutons
     chevrons, clic sur une carte latérale pour la ramener au centre)
     et les citations vivent entre guillemets français « ».
     Les photos de cas en haut des anciennes cartes disparaissent avec
     le nouveau design : chaque carte porte le portrait publié du
     témoin (monogramme pour les témoins sans avatar publié).
     TASK 110 (instruction propriétaire : « rédige des témoignages
     très propre par défaut ») : les 4 cas documentés (Sarah, David,
     Michael, le professionnel ~40 ans) sont RÉDIGÉS en témoignages
     complets et propres — chaque citation S'OUVRE sur la phrase
     documentée du cas, prolongée par une rédaction PAR DÉFAUT à
     valider ou remplacer par les retours réels du propriétaire.
     5e carte (Aminata, entrepreneure) : cas-type rédigé par défaut —
     nombre IMPAIR de cartes → pile symétrique (-2/-1/0/+1/+2), la
     carte centrale exactement au milieu de la scène.
     TASK 130 (instruction propriétaire : « je veux qu'on ait au total
     sept témoignages… en synchronisation on aura sept ») : le tableau
     passe à SEPT cartes (Sarah, David, Michael, le professionnel ~40
     ans, Aminata + les cas-types par défaut Esther et Serge) — pile
     symétrique à TROIS rangs par côté (−3…+3, voir
     stagger-testimonials.tsx), et le nombre du bloc d'avis du hero est
     synchronisé sur « +07 Témoignages ».
     TASK 131 : chaque témoin porte une note sur 5 (champ note —
     moyennes du bloc d'avis : 5, 5, 5, 5, 4,5, 5, 4,5 → moyenne
     4,86 → « 4,9/5 ») — valeurs PAR DÉFAUT comme les rédactions
     par défaut (convention Task 110) : à valider ou remplacer par
     les vraies notes des retours du propriétaire ; la moyenne du
     hero est recalculée automatiquement (TEMPS RÉEL). — */
const TEMOIGNAGES: TemoignageItem[] = [
  {
    nom: "Sarah",
    niveau: "étudiante — niveau intermédiaire",
    quote:
      "« Je comprenais l’anglais, mais dès qu’il fallait parler, je bloquais. J’ai appris à m’exprimer avec ce que je comprenais déjà. Aujourd’hui, je discute sans tout traduire. »",
    avatar: "/assets/AVATAR-SARAH-256.webp",
    avatarAlt: "Portrait de Sarah",
    initiale: "S",
    note: 5,
  },
  {
    nom: "David",
    niveau: "jeune professionnel — débutant",
    quote:
      "« Je pensais que je n’étais pas doué pour l’anglais. En réalité, personne ne m’avait jamais entraîné à parler. Aujourd’hui, je mène mes échanges professionnels en anglais. »",
    avatar: "/assets/AVATAR-DAVID-256.webp",
    avatarAlt: "Portrait de David",
    initiale: "D",
    note: 5,
  },
  {
    nom: "Michael",
    niveau: "étudiant — niveau intermédiaire",
    quote:
      "« J’ai arrêté d’attendre d’être “parfait” pour parler. Les séances m’ont appris à m’exprimer avec les mots que j’ai, puis à les enrichir chaque semaine. »",
    avatar: "/assets/AVATAR-MICHAEL-256.webp",
    avatarAlt: "Portrait de Michael",
    initiale: "M",
    note: 5,
  },
  {
    nom: "Un professionnel de 40 ans",
    niveau: "professionnel — expatriation",
    quote:
      "« À 40 ans, je reprenais l’anglais presque de zéro, pour un poste à l’international. Trois mois plus tard, je tenais des conversations entières. »",
    avatar: null,
    initiale: "P",
    note: 5,
  },
  {
    nom: "Aminata",
    niveau: "entrepreneure — clients anglophones",
    quote:
      "« Mes fournisseurs sont anglophones et je dépendais des autres pour négocier. Depuis le programme, je traite mes commandes moi-même, en anglais. »",
    avatar: null,
    initiale: "A",
    note: 4.5,
  },
  /* TASK 130 (instruction propriétaire : « je veux qu'on ait au total
     sept témoignages… sept cartes de témoignages dans la section ») :
     DEUX cartes supplémentaires, rédigées PAR DÉFAUT comme les cas-types
     Aminata et le professionnel ~40 ans (Task 110) — à valider ou
     remplacer par les retours réels du propriétaire. Monogrammes (aucun
     avatar publié pour ces personas). Le total passe à SEPT cartes, le
     nombre affiché dans le bloc d'avis du hero suit (synchronisation
     « +07 Témoignages »).
     TASK 131 : ces deux cartes portent leur note (4,5) — la moyenne
     du bloc d'avis du hero en tient compte (temps réel). */
  {
    nom: "Esther",
    niveau: "infirmière — patients anglophones",
    quote:
      "« Devant un patient anglophone, je laissais toujours une collègue parler à ma place. Aujourd’hui, je l’accueille, je le rassure et je lui explique les soins, en anglais. »",
    avatar: null,
    initiale: "E",
    note: 5,
  },
  {
    nom: "Serge",
    niveau: "technicien — missions à l’étranger",
    quote:
      "« En mission à l’étranger, je dépendais d’un collègue pour traduire. Aujourd’hui, j’installe les équipements et je forme les équipes locales, en anglais. »",
    avatar: null,
    initiale: "S",
    note: 4.5,
  },
];

/* TASK 131 (instructions propriétaire : « il y avait la note d'avis,
   c'est-à-dire 4,8/5 ou 4,9/5 etc, à la droite des cinq étoiles…
   ramène ça immédiatement et ça doit être en synchronisation avec le
   nombre total d'avis qui est dans la section témoignages. Ça doit
   être vrai et se mettre à jour en temps réel quand il y a des avis »
   + « les photos de profil regroupées doivent être les photos de
   profil de TOUS les témoignages, groupées là, et non juste
   quelques-unes ») : le bloc d'avis du hero vit sur les MÊMES données
   que la section — le NOMBRE de témoignages et la NOTE MOYENNE sont
   DÉRIVÉS du tableau TEMOIGNAGES ci-dessus (aucun nombre codé en dur
   dans le hero) : tout ajout, retrait ou changement de note d'un
   témoignage met le bloc à jour automatiquement (synchronisation
   temps réel). La moyenne n'agrège que les notes présentes (un avis
   sans note compte dans le total, pas dans la moyenne). */
const NOTES_AVIS = TEMOIGNAGES.map((t) => t.note).filter(
  (n): n is number => typeof n === "number",
);
const NOTE_AVIS = NOTES_AVIS.length
  ? NOTES_AVIS.reduce((somme, n) => somme + n, 0) / NOTES_AVIS.length
  : null;
/* Format FR : une décimale, virgule — « 4,9 ». null (aucun avis
   noté) → la note n'est pas affichée. */
const NOTE_AVIS_FORMATTEE =
  NOTE_AVIS === null ? null : NOTE_AVIS.toFixed(1).replace(".", ",");
/* « +07 Témoignages » : total à deux chiffres, DÉRIVÉ de la section
   (Task 130 — le nombre suit le tableau, il n'est plus codé en dur). */
const TEXTE_NB_AVIS = `+${TEMOIGNAGES.length
  .toString()
  .padStart(2, "0")} Témoignages`;

/* TASK 131 : pile d'avatars du bloc d'avis — les portraits de TOUS
   les témoins de la section (instruction : « les photos de toutes les
   photos de profil de tous les témoignages… doivent être groupées
   là ») : photo publiée quand elle existe, MONOGRAMME d'initiale
   sinon — la MÊME représentation que les cartes de la section. Dérivé
   de TEMOIGNAGES : la pile suit la section en temps réel. Les photos
   utilisent le MÊME fichier que la section (source unique, léger et
   en lazy). Les monogrammes sont la pastille BLANCHE à initiale
   NOIRE — l'inversion exacte du monogramme noir/blanc des cartes,
   parce que le bloc vit sur fond noir (bureau) / pastille verre
   foncée (mobile), la même inversion que le trait divide (la
   référence claire → notre fond noir). Classe .hero-avis-avatar :
   cible des paliers de compacité (globals.css) ; zIndex décroissant =
   le premier portrait devant, tous distinctement visibles. */
function AvisAvatars() {
  return (
    <>
      {TEMOIGNAGES.map((t, i) =>
        t.avatar ? (
          <img
            key={t.nom}
            src={t.avatar}
            alt=""
            width={20}
            height={20}
            loading="lazy"
            decoding="async"
            className="hero-avis-avatar relative h-5 w-5 rounded-full border-[1.5px] border-black object-cover"
            style={{ zIndex: TEMOIGNAGES.length - i }}
          />
        ) : (
          <span
            key={t.nom}
            aria-hidden="true"
            className="hero-avis-avatar hero-avis-monogram relative inline-flex h-5 w-5 items-center justify-center rounded-full border-[1.5px] border-black bg-white font-display font-medium text-black"
            style={{ zIndex: TEMOIGNAGES.length - i }}
          >
            {t.initiale}
          </span>
        ),
      )}
    </>
  );
}

function Temoignages() {
  /* TASK 114 (instruction propriétaire) : « j'ai constaté que derrière
     les cartes, tu as ajouté une couleur grise. Je veux que ce soit
     toute la session entière… que le fond de la session entière soit
     en gris » — le gris doux du site (grey-soft) est posé sur TOUTE la
     section, des deux côtés et de haut en bas (et non plus seulement
     derrière les cartes). */
  return (
    <Section
      id="temoignages"
      className="scroll-mt-20 bg-grey-soft lg:scroll-mt-24"
    >
      <Container>
        <Reveal>
          <Prose className="mx-auto max-w-[46rem] text-center">
            <Eyebrow>Témoignages</Eyebrow>
            <h2 className="t-h2 mt-4 text-black">
              Ils ont osé passer à l&apos;action.
            </h2>
            <p className="t-body">
              Ils avaient du mal à s&apos;exprimer depuis des années — voici
              ce qui a débloqué leur parole.
            </p>
          </Prose>
        </Reveal>
      </Container>
      {/* TASK 113 (instruction propriétaire : « le témoignage ne peut
          pas aller jusqu'au bord de l'écran de gauche à droite… ça doit
          respecter le margin du site ») : la scène vit DANS LE
          CONTENEUR du site — les cartes s'arrêtent aux marges du site.
          TASK 114 (instruction propriétaire) : « tout le texte entier
          des cartes ne s'affiche pas… il n'y aura pas de contenu
          découpé ou caché » + « les cartes de part et d'autre doivent
          être inférieures de taille par rapport à la carte qui est
          présentée en avant ». TASK 115 (instruction propriétaire :
          « ramène les à leur état carré précédent.. tout en t'assurant
          que leur taille permet à leur contenu d'être entièrement
          visible ») : les cartes sont de nouveau CARRÉES, avec un côté
          mesuré pour que la citation entière de chacune tienne ; les
          cartes latérales sont plus petites qu'elle (voir
          stagger-testimonials). */}
      {/* TASK 116 (instruction propriétaire) : « au niveau de la section
          témoignage, réduis l'espace qui est entre le sous-titre et les
          cartes. Réduis cet espace de moitié. » — l'écart sous-titre →
          cartes se compose de cette marge et du pavage intérieur de la
          scène (32 px sur téléphone, 40 px à partir de 640 px). La marge
          passe de 40/40/56 px à 4/0/8 px (téléphone / à partir de 640 px
          / à partir de 1024 px) : l'écart total passe de 72 à 36 px sur
          téléphone, de 80 à 40 px sur tablette et de 96 à 48 px sur
          bureau — de moitié à chaque fois. */}
      <Container className="mt-1 sm:mt-0 lg:mt-2">
        <Reveal variant="zoom">
          <StaggerTestimonials items={TEMOIGNAGES} />
        </Reveal>
      </Container>
    </Section>
  );
}

/* — « CE QUI EST INCLUS » — TASK 109 (instruction propriétaire) :
     les cartes sont présentées en ANNEAU 3D (composant
     circular-gallery). TASK 111 (instructions propriétaire) : la
     section est ÉPINGLÉE à l'écran pendant le défilement — le
     visiteur défile à travers les 10 cartes de la première à la
     dernière, de façon circulaire, avant que le scroll ne dépasse la
     section (tous appareils) ; la légende « Fais défiler la page… » 
     est SUPPRIMÉE ; les cartes sont en effet TRANSPARENT avec des
     bords arrondis, PARFAITEMENT NETTES (plus de fondu/flou) et
     légèrement plus petites.
     TASK 116 (instruction propriétaire) : « sur mobile, lorsqu'on
     scroll, la section ne doit pas se bloquer pour le défilement
     circulaire. On doit pouvoir librement scroller » — le trajet
     épinglé reste en place À PARTIR DE 640 px ; sur téléphone, la
     section occupe seulement la hauteur de son contenu (la page
     défile librement) et l'anneau se tourne au balayage horizontal
     (voir circular-gallery). — */

function CeQuiEstInclus() {
  const rideRef = useRef<HTMLDivElement>(null);
  const n = INCLUS.length;
  /* 0,4 svh de défilement par changement de carte : à l'arrivée dans
     la section, la carte 01 est en face ; le défilement traverse
     circulairement les 10 cartes (une à une) jusqu'à la carte 10,
     PUIS la page continue au-delà de la section. */
  const RIDE_PAR_CARTE = 40; /* svh */
  return (
    <section id="ce-qui-est-inclus" className="relative">
      {/* TASK 111 : ENVELOPPE DU TRAJET — 100svh (l'écran épinglé) +
          0,4svh × (n−1) de défilement dédié au parcours des cartes.
          L'enfant sticky reste BLOQUÉ plein écran tout le long du
          trajet. TASK 116 : cette hauteur ne s'applique qu'à partir de
          640 px — sur téléphone, l'enveloppe n'a aucune hauteur imposée
          (la section suit son contenu, la page défile librement). La
          part de défilement des cartes est posée en variable CSS
          (restant pilotée par le nombre de cartes), la hauteur même
          restant une classe fixe lisible par Tailwind. */}
      <div
        ref={rideRef}
        className="sm:h-[calc(100svh+var(--ride))]"
        style={{ "--ride": `${RIDE_PAR_CARTE * (n - 1)}svh` } as CSSProperties}
      >
        {/* Écran épinglé : titre + anneau restent à l'écran pendant
            tout le trajet ; les nappes vivent ici (derrière le cœur
            de l'anneau — translucidité lisible).
            TASK 116 : sur téléphone, plus d'écran épinglé — un bloc
            ordinaire de la page (marges verticales du site), que le
            doigt traverse en défilant. */}
        <div className="relative flex flex-col items-center justify-center overflow-hidden py-12 sm:sticky sm:top-0 sm:h-[100svh] sm:py-0">
          {/* Task 29 (instruction propriétaire) : les cartes vivent sur
              un anneau en VERRE — nappes de couleur derrière la scène
              pour que la translucidité du fond reste lisible. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 top-[6rem] h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgba(255,26,26,0.30)_0%,transparent_62%)] blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 bottom-[4rem] h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(28,28,64,0.30)_0%,transparent_62%)] blur-2xl"
          />
          <Container className="relative">
            <Reveal>
              <Prose className="mx-auto max-w-[46rem] text-center">
                <Eyebrow>Ce qui est inclus</Eyebrow>
                <h2 className="t-h2 mt-4 text-black">
                  Ton accompagnement de 03 mois comprend :
                </h2>
              </Prose>
            </Reveal>
          </Container>
          {/* TASK 111 : l'anneau est STRICTEMENT piloté par le
              défilelement dans l'enveloppe du trajet (carte 01 à
              l'arrivée → carte 10 en fin de trajet) ; PLUS DE
              LÉGENDE « Fais défiler la page… » — le défilement même
              mène l'anneau. */}
          <Reveal variant="zoom" className="mt-2 w-full lg:mt-4">
            <CircularGallery items={INCLUS} rideRef={rideRef} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* — « QUI SUIS-JE ? » (TASK 107 — instruction propriétaire : la
     section « Pourquoi moi ? » est renommée « Qui suis-je ? », le
     titre corrigé, le texte dicté remplace l'intro, les sept lignes
     de la liste sont SUPPRIMÉES, et le bouton devient « Rejoindre
     maintenant » (icône flèche conservée, vers l'inscription) — la
     page À propos est supprimée du projet). Portrait à gauche,
     arguments à droite. — */

function QuiSuisJe() {
  return (
    <Section className="on-dark bg-black text-white">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,24rem)_minmax(0,40rem)] lg:items-stretch lg:gap-16">
          {/* Portrait Stevens — image POURQUOI-MOI (upload propriétaire
              Task 27) */}
          <Reveal variant="left" className="flex">
            <div className="group relative mx-auto aspect-[2/3] w-full max-w-[22rem] overflow-hidden rounded-[12px] shadow-[0_4px_20px_rgba(0,0,0,0.10)] lg:mx-0 lg:aspect-auto lg:h-full lg:max-w-none">
              <ResponsiveImage
                src="/assets/POURQUOI-MOI.webp"
                alt="Stevens Akpovi, coach d'anglais, en costume noir et lunettes rondes, dans un intérieur élégant aux tons chauds"
                fill
                sizes="(max-width: 1023px) 352px, 384px"
                className="img-zoom object-cover"
              />
            </div>
          </Reveal>

          <Reveal variant="right" delay={120}>
            <Prose>
              {/* TASK 107 (instruction propriétaire) : « Pourquoi moi ? »
                  devient « Qui suis-je ? ». */}
              <Eyebrow className="text-white/75">Qui suis-je ?</Eyebrow>
              <h2 className="t-h2 mt-4 text-white">
                {/* TASK 107 : « un autre professeur » → « un
                    professeur » (dicté). */}
                Pourquoi apprendre avec moi, plutôt qu&apos;avec une
                application ou un professeur ?
              </h2>
              {/* TASK 107 (instruction propriétaire) : texte dicté —
                  présentation du coach + méthode ; les sept lignes de
                  la liste ci-dessous sont SUPPRIMÉES (leur contenu
                  est repris dans le texte). */}
              <p className="t-body text-white/85">
                Je suis <strong>Stevens AKPOVI</strong>, Coach d&apos;Anglais
                certifié, avec <strong>+03 ans</strong> d&apos;expérience. Et je
                crois qu&apos;une application ne saura jamais t&apos;accompagner
                comme il le faut. Un programme figé ne s&apos;adaptera pas à
                ton problème. Et ce blocage spécifique — <strong>comprendre
                sans oser parler</strong> — c&apos;est exactement celui que je
                traite, séance après séance.
              </p>
              <p className="t-body text-white/85">
                Une méthode claire qui fonctionne très bien chez la plupart
                de mes apprenants. Une approche personnalisée, centrée sur
                la pratique orale — pas sur la théorie.
              </p>
              <div className="mt-10">
                {/* TASK 107 (instruction propriétaire) : le bouton
                    devient « Rejoindre maintenant » (CtaButton, icône
                    flèche conservée dans le libellé) vers
                    l&apos;inscription — l&apos;ancien « Découvrir mon
                    parcours → » pointait vers la page À propos,
                    supprimée du projet. */}
                <span data-wa-cta className="inline-flex">
                  <CtaButton href="/inscription">{CTA_LABELS.pourquoiMoi}</CtaButton>
                </span>
              </div>
            </Prose>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}

/* — « POUR QUI ? » (instruction propriétaire) : qualification du
     prospect — deux cartes face à face, ce qui qualifie / ce qui
     disqualifie (croix rouges, le rouge restant réservé aux accents
     hors CTA dans cet usage sémantique d'exclusion). — */
const POUR_TOI = [
  "tu comprends déjà un peu ou assez bien l'anglais mais tu as du mal à le parler ;",
  "tu es débutant ou intermédiaire ;",
  "tu veux améliorer ton anglais pour le travail, les études, les voyages ou ta vie personnelle ;",
  "tu veux pratiquer régulièrement ;",
  "tu veux être accompagné plutôt qu'apprendre seul ;",
  "tu es prêt à pratiquer entre les séances ;",
  "tu es prêt à mettre en application mes conseils.",
];

const PAS_POUR_TOI = [
  "tu cherches une solution magique sans pratiquer ;",
  "tu veux uniquement apprendre de la grammaire ;",
  "tu ne comptes pas participer régulièrement ;",
  "tu n'es pas réellement engagé à garder la discipline jusqu'au bout.",
];

function PourQui() {
  return (
    <Section className="relative overflow-hidden">
      {/* Task 27 (instruction propriétaire) : cartes POUR QUI ? en
          apparence de VERRE TRANSPARENT (glassmorphism) au lieu du fond
          blanc plein. Pour que l'effet de verre soit BIEN LISIBLE, la
          section accueille des nappes de couleur franches (rouge site +
          bleu-gris profond) POSITIONNÉES DERRIÈRE LE CŒUR DE CHAQUE
          CARTE — c'est leur traversée translucide qui signale le verre,
          pas le voile seul. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-[26rem] h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(255,26,26,0.30)_0%,transparent_62%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-[22rem] h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(circle,rgba(28,28,64,0.30)_0%,transparent_62%)] blur-2xl"
      />
      <Container className="relative">
        <Reveal>
          <Prose className="mx-auto max-w-[46rem] text-center">
            <Eyebrow>Pour qui ?</Eyebrow>
            <h2 className="t-h2 mt-4 text-black">
              Ce programme est-il fait pour toi ?
            </h2>
            <p className="t-body">
              Je préfère te le dire franchement avant que tu t&apos;engages.
            </p>
          </Prose>
        </Reveal>

        <div className="mt-10 grid gap-6 lg:mt-14 lg:grid-cols-2 lg:gap-8">
          {/* POUR TOI — carte verre */}
          <Reveal variant="left">
            <div className="glass-card h-full p-6 md:p-8 lg:p-10">
              <h3 className="t-h3 text-black">Ce programme est pour toi si :</h3>
              <ul className="mt-6 space-y-3.5">
                {POUR_TOI.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <IconCheck className="mt-0.5 text-black" />
                    <span className="t-body">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          {/* PAS POUR TOI — carte verre */}
          <Reveal variant="right" delay={120}>
            <div className="glass-card h-full p-6 md:p-8 lg:p-10">
              <h3 className="t-h3 text-black">
                Ce programme n&apos;est PAS pour toi si :
              </h3>
              <ul className="mt-6 space-y-3.5">
                {PAS_POUR_TOI.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <IconCross className="mt-0.5" />
                    <span className="t-body">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="t-body mt-8 text-grey-mid">
                Dans ces cas, aucune méthode honnête ne te fera parler — et
                je préfère ne pas te vendre un programme qui ne te convient
                pas.
              </p>
            </div>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}

/* — SECTION PRIX (instruction propriétaire) : le contenu de l'ancienne
     page Offres, RENFORCÉ, devient le bloc central de conversion de
     l'accueil — offre unique, value stack complet à côté du prix, CTA
     dédié. Fond noir : moment le plus fort du funnel. Task 32
     (instruction propriétaire) : le value stack reprend EXACTEMENT
     les 12 choses de la section « Ce qui est inclus » (mêmes intitulés
     que les cartes 01-12) en UNE SEULE colonne. — */
/* — BANDE DÉFILANTE DES MOTS-CLÉS (instruction propriétaire Task 39,
     couleurs revues Task 41) : TOUS les mots-clés / termes du site —
     pas juste quelques-uns — défilent de la DROITE vers la GAUCHE en
     continu, séparés par des POINTS NOIRS, dans une bande ROUGE
     (--red-button) posée exactement à la limite entre la section
     « Pour qui ? » (fond clair) et la section « L'offre » (fond noir).
     Le vocabulaire est celui du site lui-même : nom du programme,
     rythme, prix, paiement unique, les 12 inclusions, garanties,
     promesse du hero. La piste porte deux copies de la
     liste ; l'animation CSS (globals.css .marquee-track) translate
     de −50 % = exactement une copie → boucle sans couture. Chaque
     item finit par son point noir + son espacement (pr-8) pour un
     rythme uniforme y compris à la jonction des deux copies. — */
const MOTS_CLES = [
  "De Comprendre à Parler™",
  "Coaching d'anglais personnalisé",
  "03 mois d'accompagnement",
  "70 000 FCFA — Paiement unique",
  "Première cohorte — 10 places",
  "Certificat de fin de programme",
  /* Task 53 : mots-clés des cartes — même ordre que la liste
     propriétaire (sans « Certificat de Fin » : ligne distincte
     ci-dessus) ; « Exercices pratiques » (ex-« Exercices
     personnalisés ») ; Task 61 : « Podcasts & Ressources » AVANT
     « Évaluation finale » (le bonus ne clôt plus la liste). */
  "Speaking & Conversation",
  "Prise de parole",
  "Prononciation",
  "Vocabulaire & Expressions",
  "Exercices pratiques",
  "Correction personnalisée",
  /* TASK 107 : mots-clés alignés sur les intitulés renommés de
     inclusions.ts (source unique). */
  "Communauté WhatsApp privée",
  "Conseils & secrets pratiques",
  "Suivi de progression",
  "Confiance & Fluidité",
  "Podcasts & Ressources",
  "Évaluation finale",
  "Trois séances de 1h30 par semaine",
  "Coaching en ligne",
  "Accompagnement personnalisé",
  "Niveau réel évalué",
  "Situations de la vie réelle",
  "Progression mesurable",
  "Parler avec aisance",
  "Sans peur de faire des erreurs",
  "Expression naturelle et confiante",
  "Garantie d'engagement",
  "Remboursement intégral",
  "Parler anglais avec confiance",
] as const;

function BandeMotsCles() {
  return (
    <section
      aria-label="Les mots-clés du programme"
      className="marquee-band on-dark relative border-b border-black/20 bg-red-button py-4 text-white md:py-5"
    >
      <div className="marquee-viewport">
        <div className="marquee-track items-center">
          {[...MOTS_CLES, ...MOTS_CLES].map((mot, i) => (
            <span
              key={i}
              aria-hidden={i >= MOTS_CLES.length || undefined}
              className="flex items-center gap-8 pr-8"
            >
              <span className="whitespace-nowrap text-[0.8125rem] font-bold uppercase tracking-[0.16em] text-white/90 md:text-sm">
                {/* Task 54 (instruction propriétaire) : le ™ doit être
                    en HAUT, comme un exposant mathématique — pas posé
                    sur la ligne de base. Les items restent des
                    chaînes ; celle qui porte le ™ rend le symbole en
                    <sup>. */}
                {mot.endsWith("™") ? (
                  <>
                    {mot.slice(0, -1)}
                    <sup className="top-[-0.6em] text-[0.6em]">™</sup>
                  </>
                ) : (
                  mot
                )}
              </span>
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-black"
              />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/** TASK 116 (instruction propriétaire) — LIBELLÉ DES BOUTONS DES CARTES
 *  « Prix de lancement » et « 10 places seulement » : « sur les appareils
 *  mobiles […] il y a le mot s'inscrire qui s'affiche en première
 *  position et les autres mots s'affichent en dessous, c'est pas bien
 *  […] s'inscrire maintenant soit sur une première ligne en haut et le
 *  reste du nom du bouton va s'afficher en dessous. Donc on aura deux
 *  lignes […] et non affiché mot par mot, ligne par ligne. »
 *  Le libellé « S'inscrire maintenant — 70 000 FCFA » est présenté en
 *  DEUX MORCEAUX insécables — « S'inscrire maintenant », puis
 *  « — 70 000 FCFA » — séparés par une espace sécable : quand le bouton
 *  est trop étroit pour une ligne, le libellé passe exactement sur ces
 *  deux lignes (jamais mot à mot) ; quand tout tient, il reste sur une
 *  seule ligne. Les deux morceaux vivent dans un seul élément (un seul
 *  item du bouton) : l'icône de flèche reste collée au libellé. */
function LibelleMontant({ texte }: { texte: string }) {
  const [titre, ...reste] = texte.split(" — ");
  return (
    <span>
      <span className="whitespace-nowrap">{titre}</span>
      {reste.length > 0 ? (
        <>
          {" "}
          <span className="whitespace-nowrap">— {reste.join(" — ")}</span>
        </>
      ) : null}
    </span>
  );
}

function SectionPrix() {
  return (
    <Section className="on-dark relative overflow-hidden bg-black text-white">
      {/* Task 29 (instruction propriétaire) : les DEUX cartes de
          l'offre passent en VERRE TRANSPARENT sombre (style Pour
          qui ?) — nappes derrière chaque carte. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-[14rem] h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(255,26,26,0.26)_0%,transparent_62%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-[10rem] h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(circle,rgba(28,28,64,0.26)_0%,transparent_62%)] blur-2xl"
      />
      <Container className="relative">
        <Reveal>
          <Prose className="mx-auto max-w-[46rem] text-center">
            {/* TASK 107 (instruction propriétaire) : la section
                « L&apos;offre » est renommée « De COMPRENDRE à PARLER™ »
                (libellé exact dicté, K en exposant — même convention
                que l&apos;eyebrow du hero pre-launch). */}
            <Eyebrow className="text-white/75">
              De COMPRENDRE à PARLER
              <sup className="top-[-0.6em] text-[0.6em]">™</sup>
            </Eyebrow>
            <h2 className="t-h2 mt-4 text-white">
              <span className="text-red-button">03 mois</span> pour passer de
              la compréhension à la parole.
            </h2>
            {/* TASK 107 (instruction propriétaire) : le sous-titre
                « Programme « De Comprendre à Parler™ » — 03 mois de
                coaching d&apos;anglais personnalisé, en ligne. » devient
                « 100 % en ligne – Où que tu sois. » (texte dicté). */}
            <p className="t-body text-white/85">
              100 % en ligne – Où que tu sois.
            </p>
          </Prose>
        </Reveal>

        {/* Task 27 (instruction propriétaire) : les DEUX cartes de
            l'offre ont strictement la MÊME LARGEUR — grille 2 colonnes
            égales (plus de colonnes asymétriques 28rem/32rem). */}
        <div className="mx-auto mt-10 grid max-w-[64rem] gap-6 lg:mt-14 lg:grid-cols-2 lg:gap-8">
          {/* Bloc prix */}
          <Reveal variant="left">
            <div className="glass-card glass-dark flex h-full flex-col p-6 md:p-10">
              {/* Task 50 (recommandation expert marketing) : « Paiement
                  unique » devient « PRIX DE LANCEMENT » — tarif normal
                  barré au-dessus du prix réel, mention première cohorte.
                  Contraste volontairement élégant : pas de « profitez
                  vite », le positionnement reste premium coaching. */}
              <p className="t-caption font-medium uppercase tracking-[0.14em] text-red-button">
                Prix de lancement
              </p>
              {/* TASK 107 (instruction propriétaire) : le tarif normal
                  barré « 120 000 FCFA » vit DÉSORMAIS sur la MÊME LIGNE,
                  À GAUCHE du prix réel « 70 000 FCFA » (l&apos;affichage
                  empilé de deux blocs est remplacé par une seule ligne
                  de prix : barré d'abord, prix fort ensuite).
                  TASK 116 (instruction propriétaire) : « sur la carte
                  prix lancement, au niveau du montant affiché en
                  dessous, le prix barré doit être à la gauche du prix,
                  non barré. Obligatoirement, et non au-dessus. Ça doit
                  être à gauche, sur la même ligne. » — la ligne de prix
                  ne repasse PLUS à la ligne, sur aucun écran : sur
                  téléphone, les trois écritures se resserrent (prix
                  barré 14 px, prix 24 → 28 px, unité 13 → 15 px selon
                  la largeur de l'écran — mêmes tailles que la carte
                  « 10 places seulement »), si bien que le trio tient
                  jusqu'à 320 px d'écran. */}
              <p className="mt-6 flex flex-nowrap items-baseline gap-x-3 max-sm:gap-x-2">
                <span className="whitespace-nowrap text-[1.125rem] font-[550] tabular-nums text-white/50 line-through max-sm:text-[0.875rem]">
                  {OFFRE.prixNormal} {OFFRE.devise}
                </span>
                {/* Prix fort + unité insécables — le « FCFA » ne passe
                    JAMAIS seul à la ligne (QA : le trio barré + prix +
                    unité tient sur UNE ligne dès 416 px de contenu). */}
                <span className="whitespace-nowrap">
                  <span className="t-stat text-white max-sm:text-[clamp(1.5rem,7.78vw,1.75rem)]">{OFFRE.prix}</span>{" "}
                  <span className="t-stat-unit text-white max-sm:text-[clamp(0.8125rem,4.17vw,0.9375rem)]">{OFFRE.devise}</span>
                </span>
              </p>
              <p className="t-caption mt-4 italic text-white/70">
                {/* TASK 107 (instruction propriétaire) : phrase dictée —
                    les deux mentions de clôture fusionnent en une seule. */}
                Tarif de lancement réservé à la première cohorte, et prendra
                fin à la clôture de celle-ci.
              </p>
              <p className="t-body mt-6 text-white/85">
                {/* TASK 107 (instruction propriétaire) : les deux blocs
                    « Pas d&apos;abonnement… » / « Un seul paiement… »
                    deviennent la phrase dictée. */}
                Paiement unique. Sans frais cachés.
              </p>

              {/* TASK 109 (instruction propriétaire) : la BARRE
                  HORIZONTALE DES TROIS MOIS (points Mois 1 / Mois 2 /
                  Mois 3) qui vivait sous « Paiement unique. Sans frais
                  cachés. » est SUPPRIMÉE — la carte enchaîne directement
                  sur la phrase de valeur. */}

              {/* Task 54 (instruction propriétaire) : phrase de valeur
                  DÉPLACÉE depuis la carte « Voici tout ce que tu reçois
                  pour 70 000 FCFA : » vers cette carte — reformulée
                  « Un accompagnement complet… ». */}
              <p className="t-body mt-6 pb-6 text-white/85">
                Un accompagnement complet sur trois mois — pas des
                séances isolées, mais un parcours structuré, du premier
                déclic jusqu&apos;à une parole qui tient debout.
              </p>

              <div>
                {/* TASK 116 (instruction propriétaire) : libellé sur
                    deux lignes propres sur téléphone (« s'inscrire
                    maintenant » puis le montant) — LibelleMontant ; la
                    classe cta-montant resserre le bouton sur les
                    écrans les plus étroits (globals.css). */}
                <span data-wa-cta className="inline-flex w-full">
                  <CtaButton href="/inscription" className="w-full cta-montant">
                    <LibelleMontant texte={CTA_LABELS.rejoindre} />
                  </CtaButton>
                </span>
                {/* TASK 107 (instruction propriétaire) : sous le bouton,
                    « Paiement unique • Accès au programme pendant
                    03 mois » devient « Paiement sécurisé », suivi de la
                    rangée des LOGOS des moyens de paiement (MTN MoMo,
                    Moov Money, Wave, Orange Money, Celtiis Cash, Visa,
                    MasterCard, Crypto) — exactement comme sous les
                    boutons d&apos;achat des pages de vente Maketou et
                    Chariow. */}
                <p className="t-caption mt-4 text-center text-white/70">
                  {OFFRE.sousCtaPrix}
                </p>
                <PaymentLogos className="mt-3" />
              </div>
            </div>
          </Reveal>

          {/* Value stack — tout ce que tu reçois (instruction
              propriétaire : ne jamais écrire juste « 70 000 FCFA »).
              Task 32 : les inclusions en UNE SEULE colonne dans la même
              carte. TASK 107 (instructions propriétaire) : « Évaluation
              finale » devient « CERTIFICAT DE FIN DE PROGRAMME » en
              DERNIER item de la liste — le bloc séparé « Certificat de
              fin de programme / Délivré à chaque apprenant… » et son
              trait horizontal sont SUPPRIMÉS ; « Communauté WhatsApp
              privée » et « Conseils & secrets pratiques » coulissent
              depuis inclusions.ts (source unique). Les deux cartes de
              la section ont EXACTEMENT la même hauteur (grille
              items-stretch + h-full des deux cartes). */}
          <Reveal variant="right" delay={120}>
            <div className="glass-card glass-dark flex h-full flex-col p-6 md:p-10">
              <h3 className="t-h3 text-white">
                {/* TASK 109 (instruction propriétaire) : « pour » → « pour
                    seulement » (libellé dicté). */}
                Voici tout ce que tu reçois pour seulement {OFFRE.prix}{" "}
                {OFFRE.devise} :
              </h3>
              <ul className="mt-6 grid gap-y-4">
                {/* TASK 109 : VALUE_STACK dérive d’inclusions.ts — les
                    items « Suivi de progression » et « Évaluation finale »
                    n’existent plus (source unique). */}
                {VALUE_STACK.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <IconCheck className="mt-0.5 text-white" fg="#000000" />
                    <span className="t-body text-white/90">{item}</span>
                  </li>
                ))}
                <li className="flex items-start gap-3">
                  <IconCheck className="mt-0.5 text-white" fg="#000000" />
                  <span className="t-body font-semibold tracking-[0.02em] text-white">
                    CERTIFICAT DE FIN DE PROGRAMME
                  </span>
                </li>
              </ul>
            </div>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}

/* — GARANTIE + PREUVE (instruction propriétaire) : la garantie est
     basée sur l'ENGAGEMENT, jamais une promesse absolue de résultat
     sans conditions ; le contenu PREUVE (cas réel + 98 %) vit
     désormais À DROITE du cadre garantie — hors du cadre, pas dedans.
     Carte « contrat » sur fond clair, bordure noire épaisse (héritage
     DA de l'encart Offres). — */
function Garantie() {
  return (
    <Section>
      <Container>
        {/* TASK 109 (instruction propriétaire) : les deux blocs ont la
            MÊME HAUTEUR — grille items-stretch + cartes h-full (le cadre
            Garantie grandit avec la colonne Preuve). */}
        <div className="grid items-stretch gap-10 lg:grid-cols-2 lg:gap-12">
          {/* Cadre garantie — à gauche */}
          <Reveal variant="left" className="h-full">
            <div className="flex h-full flex-col rounded-[12px] border-2 border-black p-6 md:p-10">
              <Eyebrow>Garantie</Eyebrow>
              <h2 className="t-h2 mt-4 text-black">
                Une garantie basée sur ton engagement.
              </h2>
              <p className="t-body mt-6">
                {/* TASK 107 (instruction propriétaire) : « ton argent,
                    en entièreté » → « ton investissement » (dicté). */}
                Je ne te promets pas un résultat sans conditions — personne ne
                peut honnêtement contrôler à ta place si tu parles. Ce que je
                peux t&apos;engager, c&apos;est ceci : si tu remplis les
                conditions ci-dessous et qu&apos;à deux mois tu ne t&apos;exprimes
                toujours pas en anglais, je te rembourse 100 % de ton
                investissement.
              </p>

              {/* Les conditions — ce que la garantie exige
                  TASK 107 (instruction propriétaire) : les quatre
                  conditions sont reformulées telles que dictées. */}
              <ul className="mt-8 space-y-3 border-t border-grey-line pt-6">
                {[
                  "Tu participes à toutes les séances du programme.",
                  "Tu fais tous les exercices donnés lors du programme.",
                  "Tu appliques toutes les corrections travaillées ensemble.",
                  "Tu mets vraiment en application tous mes conseils.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <IconCheck className="mt-0.5 text-black" />
                    <span className="t-body">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          {/* Preuve — à DROITE du cadre, hors du cadre
              (instruction propriétaire) */}
          <Reveal variant="right" delay={120} className="h-full">
            <Prose className="flex h-full flex-col">
              <Eyebrow>Preuve</Eyebrow>
              <h2 className="t-h2 mt-4 text-black">
                Un parcours réel : de la compréhension au poste
                international.
              </h2>
              <p className="t-body">
                Un professionnel d&apos;une quarantaine d&apos;années
                comprenait l&apos;anglais depuis des années — et bloquait
                complètement à l&apos;oral. Trois mois de coaching centré sur
                la pratique orale de son domaine, et il s&apos;exprimait avec
                l&apos;aisance nécessaire pour prendre son poste à
                l&apos;international. Ce n&apos;est pas de la magie. C&apos;est
                de la pure pratique.
              </p>
              <p className="t-body">
                {/* TASK 107 (instruction propriétaire) : « s&apos;expriment
                    librement » → « commencent à s&apos;exprimer » (dicté). */}
                Et ce n&apos;est pas un cas isolé : 98 % de mes débutants
                absolus commencent à s&apos;exprimer après un mois de coaching.
              </p>
              {/* Task 55 (instruction propriétaire) : ce nuage honnête
                  vit désormais ICI, à la suite du texte de la Preuve
                  et AVANT le bouton « Voir les résultats » — il ne
                  clôture plus la carte Garantie. */}
              <p className="t-body mt-6 text-grey-mid">
                Ce que je ne promets pas : que l&apos;anglais arrive tout seul.
                <br />
                {/* TASK 107 (instruction propriétaire) : « ton argent » →
                    « ton investissement » (dicté). */}
                Ce que je promets : si tu fais ta part et que ça ne suffit
                pas, tu ne perds pas ton investissement.
              </p>
              <div className="mt-auto pt-8">
                {/* TASK 113 (instruction propriétaire) : le bouton de la
                    partie Preuve devient « S&apos;inscrire maintenant » —
                    FOND NOIR + BALAYAGE LUMINEUX PAR DÉFAUT (.btn-preuve),
                    et au SURVOL il devient TRANSPARENT avec le TEXTE
                    NOIR (instruction dictée) ; mt-auto l&apos;aligne en
                    bas de la colonne, au même niveau que le bas du cadre
                    Garantie (hauteurs égales). */}
                <span data-wa-cta className="inline-flex">
                  <Link href="/inscription" className="btn btn-preuve t-btn">
                    {CTA_LABELS.voirResultats}
                  </Link>
                </span>
              </div>
            </Prose>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}

/* — FAQ (instruction propriétaire) : le contenu de la page FAQ, renforcé,
     intégré à l'accueil pour traiter les objections avant le CTA final.
     Ancre #faq : la navigation « FAQ » (header + footer) pointe directement
     ici — la page FAQ autonome a été supprimée (instruction propriétaire). — */
const FAQ_OBJECTIONS = [
  {
    question: "Et si je suis débutant ?",
    answer:
      /* TASK 111 (instruction propriétaire) : « commencent à
         s'exprimer après un mois » — même formulation que la
         section Ma méthode. */
      "Ce programme est fait pour toi : débutants et intermédiaires sont exactement les apprenants que j'accompagne. 98 % de mes débutants absolus commencent à s'exprimer après un mois — chaque séance part de ton niveau réel, pas d'un programme figé.",
  },
  {
    question:
      "Et si je comprends l'anglais mais que je n'arrive vraiment pas à parler ?",
    answer:
      "C'est précisément pour ce blocage que le programme existe. Comprendre sans parler n'est pas un problème de connaissances : c'est un manque de pratique orale. Ici, tu parles dès la première séance, avec quelqu'un qui corrige au bon moment.",
  },
  {
    question: "Et si je fais beaucoup d'erreurs ?",
    answer:
      "Les erreurs font partie de l'apprentissage — les figer, c'est ce qui te bloque aujourd'hui. Je les corrige au bon moment, sans te couper, pour que chaque erreur devienne un progrès au lieu d'une peur.",
  },
  {
    question: "Combien de temps dois-je consacrer au programme ?",
    answer:
      "Trois séances de 1h30 par semaine, plus de courts exercices personnalisés entre les séances. C'est un rythme volontairement régulier : c'est lui qui installe l'anglais dans ton quotidien.",
  },
  {
    question: "Les séances sont-elles en ligne ?",
    answer:
      "Oui, à 100 %. En visioconférence, avec un lien envoyé avant chaque séance. Aucun déplacement, aucun matériel à acheter — où que tu sois.",
  },
  {
    question: "Comment fonctionne le paiement ?",
    answer:
      "Un paiement unique de 70 000 FCFA au moment de l'inscription. Après le formulaire, tu es dirigé automatiquement vers le paiement sécurisé. Une fois l'inscription terminée, aucun remboursement ne sera accordé. Toute inscription est définitive.",
  },
  {
    question: "Pourquoi le prix est-il de 70 000 FCFA ?",
    answer:
      "70 000 FCFA est le tarif de lancement, réservé à la première cohorte. Quand cette cohorte sera fermée, le programme passera à son tarif normal : 120 000 FCFA. Le paiement reste unique — pas d'abonnement, pas de frais cachés.",
  },
  {
    question: "Pourquoi seulement 10 places ?",
    answer:
      /* TASK 111 (instruction propriétaire) : réponse dictée —
         « La cohorte est volontairement limitée pour garantir un
         suivi personnalisé sur la progression linguistique de chaque
         apprenant. » */
      "La cohorte est volontairement limitée pour garantir un suivi personnalisé sur la progression linguistique de chaque apprenant.",
  },
  {
    question: "Pourquoi un paiement unique ?",
    answer:
      "Parce que le programme est un accompagnement complet de 03 mois, pas un abonnement. Pas de paiement mensuel, pas de reconduction, pas de frais cachés — tu sais exactement ce que tu paies, une fois.",
  },
  {
    question: "Est-ce que 03 mois suffisent ?",
    answer:
      "Le premier déclic — oser parler sans blocage — arrive généralement dès le premier mois. Trois mois, c'est le temps nécessaire pour que la pratique s'installe durablement, et le format a déjà mené un apprenant jusqu'à un poste international. La garantie basée sur ton engagement couvre exactement ce point.",
  },
  {
    question: "Que se passe-t-il après les 03 mois ?",
    answer:
      "Tu repars avec une pratique installée : tu prends la parole plus facilement, tu construis tes phrases plus naturellement, tu as moins besoin de traduire mentalement. Si tu souhaites continuer, on en parle ensemble — sans engagement.",
  },
  {
    question: "Y a-t-il un certificat à la fin du programme ?",
    answer:
      "Oui. À l'issue des 03 mois, chaque apprenant ayant complété le programme reçoit un certificat de fin de programme — il atteste que tu as complété l'intégralité du parcours.",
  },
];

function FaqSection() {
  return (
    <Section id="faq" className="scroll-mt-20 bg-grey-soft lg:scroll-mt-24">
      <Container>
        <Reveal>
          <Prose className="mx-auto max-w-[46rem] text-center">
            <Eyebrow>Questions fréquentes</Eyebrow>
            <h2 className="t-h2 mt-4 text-black">
              Ce que tu te demandes peut-être.
            </h2>
          </Prose>
        </Reveal>
        <Reveal variant="zoom" className="mt-10 lg:mt-14">
          <FaqAccordion
            className="mx-auto max-w-[52rem]"
            items={FAQ_OBJECTIONS}
          />
        </Reveal>
      </Container>
    </Section>
  );
}

/* — CTA FINAL : clôture du funnel. Task 28 (instruction propriétaire) :
      la carte « Le coût de l'inaction » doit venir AVANT le bouton
      — elle vit désormais dans cette section finale de l'accueil (le
      footer la masque sur l'accueil via hideCarte : pas de double
      affichage ; toutes les autres pages conservent la carte en tête
      de footer).
    Task 50 (recommandation expert marketing) : bloc de conversion
      « REJOINS LA PREMIÈRE COHORTE » — le prospect comprend
      simultanément : ce qu'il obtient → pourquoi seulement 10
      personnes → pourquoi le prix est actuellement de 70 000 FCFA →
      ce qu'il doit faire maintenant. Rareté RÉELLE (capacité
      opérationnelle) + prix de lancement réel — pas de compteurs,
      pas d'urgence artificielle.
    Task 55 (instruction propriétaire) : le bouton « Rejoindre la
      cohorte » et son résumé vivent SOUS la carte « Le coût de
      l'inaction » — et NON sous la carte décision « De Comprendre à
      Parler™ ».
    Task 56 (instruction propriétaire) : la carte décision « De
      Comprendre à Parler™ » passe APRÈS le bouton — ordre final :
      carte « coût de l'inaction » → bouton + résumé → carte
      décision. La carte inaction reste le déclencheur immédiat du
      CTA (esprit Task 28/55) ; la carte décision clôt la section.
    TASK 112 (instruction propriétaire) : les DEUX cartes sont
      PERMUTÉES — la carte décision « 10 places seulement » OUVRE
      désormais la section et la carte « Le coût de l'inaction » la
      CLÔT (dernier élément de la page, juste au-dessus du footer).
      Le bouton « Rejoindre la cohorte » vit DANS la carte décision,
      en TOUTE DERNIÈRE position (sous « Délivré à chaque apprenant
      ayant complété le programme. »), avec « Paiement sécurisé » puis
      les logos de moyens de paiement dessous ; le résumé texte qui
      vivait sous le bouton est SUPPRIMÉ ; le certificat suit
      directement le prix (son trait de séparation est supprimé). — */
function CtaFinal() {
  return (
    <Section className="on-dark relative overflow-hidden bg-black pb-12 text-white lg:pb-16">
      {/* Task 29 : les cartes verre ont besoin de matière derrière
          elles pour que la translucidité se lise — nappes franches
          TRAVERSANT les cartes (leçon Task 27). Sur fond NOIR, le
          bleu-gris doit être PLUS CLAIR (96,110,190) pour transparaître
          à travers le voile du verre. Task 56 : la nappe bleue revient
          en tête de section (right, top 4rem) traverser la carte
          « coût de l'inaction » (1re) et le CTA ; la nappe rouge
          descend (left, top 38rem) derrière la carte décision (606
          → 1174 px dans la section, centre 890 px) qui clôt
          désormais la section.
          TASK 112 (instruction propriétaire) : les deux cartes sont
          PERMUTÉES — la nappe bleue (tête de section) traverse
          désormais la carte décision « 10 places seulement » (1re) et
          la nappe rouge (bas de section) la carte « coût de
          l'inaction » (2e, dernière). Positions inchangées. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[8rem] top-[4rem] h-[38rem] w-[38rem] rounded-full bg-[radial-gradient(circle,rgba(96,110,190,0.30)_0%,transparent_62%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[8rem] top-[38rem] h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(255,26,26,0.32)_0%,transparent_62%)] blur-2xl"
      />
      <Container className="relative">
        {/* TASK 112 (instruction propriétaire) : la carte décision
            « 10 places seulement » OUVRE désormais la section — elle
            prend la place de la carte « coût de l'inaction ». Task 50 :
            présentation experte de la décision — 10 places → prix de
            lancement → certificat → bouton. */}
        <Reveal variant="zoom">
          <div className="glass-card glass-dark mx-auto max-w-[46rem] p-6 md:p-10">
            {/* TASK 107 (instruction propriétaire) : le titre de la carte
                « « De Comprendre à Parler™ » — 03 mois de coaching »
                devient « 10 places seulement » (accent rouge, même
                style que l’ancienne puce). */}
            <p className="t-caption font-medium uppercase tracking-[0.14em] text-red-button">
              {OFFRE.places} places seulement
            </p>
            <h2 className="t-h2 mt-4 text-white">
              Rejoins la{" "}
              <span className="text-red-button">première cohorte</span>.
            </h2>
            {/* TASK 107 (instruction propriétaire) : le trait
                horizontal sous « Rejoins la première cohorte. » et la
                puce « 10 places seulement » qui vivait dessous sont
                SUPPRIMÉS — la phrase « Cohorte volontairement
                limitée… » devient « Volontairement limitée… » (le
                « Cohorte » initial saute, dicté). */}
            <p className="t-body mt-6 text-white/85">
              Volontairement limitée, pour garantir un véritable
              accompagnement de chaque apprenant.
            </p>

            {/* Prix de lancement — tarif normal barré */}
            <div className="mt-6 border-t border-white/15 pt-6">
              <p className="t-caption font-medium uppercase tracking-[0.14em] text-white/75">
                Prix de lancement
              </p>
              {/* TASK 109 (instruction propriétaire) : le tarif normal
                  barré « 120 000 FCFA » vit À GAUCHE du prix réel
                  « 70 000 FCFA », sur la MÊME ligne — même ordre que la
                  carte « Prix de lancement » de la section
                  De COMPRENDRE à PARLER™ (barré d’abord, prix fort
                  ensuite).
                  TASK 116 (instruction propriétaire) : même correction
                  que sur l’autre carte — la ligne ne repasse plus à la
                  ligne et les tailles du téléphone tiennent jusqu’à 320
                  px d’écran. */}
              <p className="mt-2 flex flex-nowrap items-baseline gap-x-3 max-sm:gap-x-2">
                <span className="whitespace-nowrap text-[0.875rem] font-[550] tabular-nums text-white/50 line-through sm:text-[1.25rem]">
                  {OFFRE.prixNormal} {OFFRE.devise}
                </span>
                <span className="whitespace-nowrap">
                  {/* TASK 109-bis (instruction propriétaire : « sur la
                      MÊME ligne toujours ») : tailles resserrées sous
                      640 px pour que le trio barré + prix + unité tienne
                      sur UNE seule ligne dès 360 px de contenu.
                      TASK 116 : la taille suit la largeur de l’écran
                      (24 → 28 px) pour que la ligne tienne jusqu’à
                      320 px d’écran, comme sur la carte « Prix de
                      lancement ». */}
                  <span className="t-stat text-white max-sm:text-[clamp(1.5rem,7.78vw,1.75rem)]">{OFFRE.prix}</span>{" "}
                  <span className="t-stat-unit text-white max-sm:text-[clamp(0.8125rem,4.17vw,0.9375rem)]">{OFFRE.devise}</span>
                </span>
              </p>
            </div>

            {/* Certificat de fin de programme — TASK 112 (instruction
                propriétaire) : DIRECTEMENT à la suite du prix affiché ;
                le trait horizontal de séparation qui le précédait est
                SUPPRIMÉ. */}
            <div className="mt-6">
              <p className="t-caption font-medium uppercase tracking-[0.14em] text-white/75">
                Certificat de fin de programme
              </p>
              <p className="t-body mt-2 text-white/85">
                Délivré à chaque apprenant ayant complété le programme.
              </p>
            </div>

            {/* TASK 112 (instruction propriétaire) : le bouton « Rejoindre
                la cohorte » vit SUR la carte, en TOUTE DERNIÈRE position —
                juste après « Délivré à chaque apprenant ayant complété le
                programme. » ; le résumé texte qui vivait sous lui est
                SUPPRIMÉ. « Paiement sécurisé » puis les logos de moyens
                de paiement suivent, SOUS le bouton. Bouton pleine largeur
                de la carte, comme celui de la carte « Prix de lancement ». */}
            <div className="mt-6">
              {/* TASK 116 (instruction propriétaire) : « sur la carte, dix
                  places seulement aussi… il faut que s'inscrire
                  maintenant soit sur la première ligne obligatoirement
                  et le reste du texte sera sur la deuxième ligne et non
                  affiché mot par mot » — LibelleMontant ; la classe
                  cta-montant resserre le bouton sur les écrans les plus
                  étroits (globals.css). */}
              <span data-wa-cta className="inline-flex w-full">
                <CtaButton href="/inscription" className="w-full cta-montant">
                  <LibelleMontant texte={CTA_LABELS.rejoindreCohorte} />
                </CtaButton>
              </span>
              {/* TASK 107 (instruction propriétaire) : la mention
                  italique « Tarif de lancement pour la première
                  cohorte. » devient « Paiement sécurisé », suivie de la
                  rangée des LOGOS des moyens de paiement — comme sous
                  les boutons d’achat des pages de vente Maketou et
                  Chariow.
                  TASK 117 (instruction propriétaire) : « le texte
                  paiement sécurisé et les logos des moyens de paiement
                  qui sont sous le bouton CTA doivent être centrés
                  horizontalement et non alignés à gauche » — la mention
                  ET les logos passent au CENTRE horizontal (l’alignement
                  à gauche de la Task 109 est abandonné, même règle que
                  la carte « Prix de lancement » et le formulaire
                  d’inscription). */}
              <p className="t-caption mt-3 text-center text-white/70">
                Paiement sécurisé
              </p>
              <PaymentLogos className="mt-3" />
            </div>
          </div>
        </Reveal>

        {/* TASK 112 (instruction propriétaire) : la carte « Le coût de
            l'inaction » CLÔT désormais la section — elle prend la place
            de la carte décision et devient le dernier élément de la
            page, juste au-dessus du footer.
            TASK 125 (instruction propriétaire) : le bouton « S'inscrire »
            du footer vit désormais dans cette carte (fin de carte,
            centré) — il mène à la page d'inscription. */}
        <Reveal variant="zoom" className="mt-10 lg:mt-14">
          <CarteUrgenceEthique className="mx-auto max-w-[46rem]" avecCta />
        </Reveal>
      </Container>
    </Section>
  );
}

/** Overlay noir → blanc (500ms). TASK 79 (instruction propriétaire :
    « tout doit être dynamique ») : observateur PERSISTANT — le fondu se
    rejoue à CHAQUE entrée dans le viewport (noir → transparent) et le
    retour au noir est animé à la sortie (transition posée sur l'état
    de base en CSS, même langage motion que .reveal). Reduced motion :
    coupe nette pilotée par le style inline. */
function DarkFadeOverlay() {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.15 });
  const reduced = usePrefersReducedMotion();

  // Entrée : fondu 500ms vers transparent (ou coupe nette en reduced
  // motion). Sortie : retour animé au noir (transition de la base).
  const revealed = inView && !reduced;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        "dark-fade pointer-events-none absolute inset-0 z-10 bg-black",
        revealed && "is-visible",
      )}
      style={revealed ? undefined : { opacity: inView ? 0 : 1 }}
    />
  );
}
