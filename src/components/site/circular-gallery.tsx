"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * GALERIE CIRCULAIRE 3D — « CE QUI EST INCLUS » (TASK 109 —
 * instruction propriétaire : les cartes de la section sont présentées
 * comme le composant circular-gallery : un anneau de cartes en
 * perspective 3D).
 *
 * TASK 111 (instructions propriétaire) :
 *  - LA SECTION EST ÉPINGLÉE À L'ÉCRAN pendant le défilement : quand
 *    le visiteur arrive dans la section, elle se BLOQUE plein écran
 *    (sticky 100svh dans une enveloppe haute de 100svh + 40svh par
 *    changement de carte) et le défilement traverse les cartes DE LA
 *    PREMIÈRE (01) À LA DERNIÈRE (10), de façon circulaire, AVANT que
 *    le scroll ne dépasse la section. La rotation est STRICTEMENT
 *    pilotée par la position de défilement (déterministe et réversible).
 *    Depuis la TASK 116, ce trajet épinglé reste en place À PARTIR DE
 *    640 px de large (tablette et bureau) ; sur téléphone, voir le
 *    mode LIBRE de la TASK 116 ci-dessous.
 *  - CARTES EN EFFORT TRANSPARENT avec des BORDS ARRONDIS
 *    (rounded-[14px], fond translucide, fine bordure).
 *  - CARTES PARFAITEMENT NETTES, JAMAIS FLOUES, même en défilement :
 *    toutes les cartes restent à opacité PLEINE (1) tant qu'elles font
 *    face au visiteur ; seules les cartes de dos restent masquées
 *    (backface-visibility: hidden — cartes TYPOGRAPHIQUES, jamais
 *    renvoyées en miroir).
 *  - TAILLE DES CARTES LÉGÈREMENT RÉDUITE : 205×272 px à partir de
 *    640 px ; sur téléphone, dimensions de la TASK 116 ci-dessous.
 *
 * TASK 113 (instruction propriétaire) — LA CARTE DE DEVANT PASSE EN
 *   EFFET GLACE, AU SURVOL : effets NÉON (rouge, bleu, dégradé) —
 *   classes .glass-card-front et .neon-card dans globals.css.
 *
 * TASK 114 (instructions propriétaire) — TROIS RETOURS SUR L'ANNEAU :
 *  1. « Je veux que les numéros des cartes soient en couleur rouge » —
 *     le numéro de chaque carte passe du noir atténué au rouge du site
 *     (text-red-button).
 *  2. « Sur la carte numéro 9, la mention bonus… je veux que tu la
 *     transformes en une étoile. Et dans cette étoile-là sera gravé
 *     Bonus, simplement » — le badge « Bonus » (pastille bordée) est
 *     remplacé par une ÉTOILE à cinq branches rouge, posée sur l'angle
 *     supérieur droit de la carte, avec « BONUS » gravé en blanc dans
 *     son centre (BonusStar + .bonus-star dans globals.css).
 *  3. « Lorsqu'on clique sur une carte qui n'est pas devant, la carte
 *     doit venir devant » — un clic (ou Entrée / Espace au clavier)
 *     sur une carte latérale l'amène devant : trajet épinglé, la page
 *     défile JUSQU'À la position où cette carte est en face ; mode
 *     libre (TASK 116), l'anneau TOURNE jusqu'à elle.
 *
 * TASK 115 (instruction propriétaire) — « réduis la taille du badge
 *   étoile "Bonus" pour que ça ne déborde pas de la carte » : l'étoile
 *   est plus petite et posée ENTIÈREMENT dans la carte, près de l'angle
 *   supérieur droit (à 6 px des bords de la carte) : à droite du numéro
 *   et AU-DESSUS du titre (qui commence à 64 px du haut de la carte).
 *   Elle ne dépasse plus de la carte sur aucun écran.
 *
 * TASK 116 (instruction propriétaire) — QUATRE RETOURS SUR L'ANNEAU :
 *  1. « Sur mobile, lorsqu'on scroll, la section ne doit pas se bloquer
 *     pour le défilement circulaire. On doit pouvoir librement scroller,
 *     mais pour le défilement circulaire, on doit pouvoir être capable
 *     de scroller horizontalement pour faire défiler le cercle […]. On
 *     doit être capable de défiler horizontalement, mais on peut aussi
 *     défiler, scroller down pour continuer et pour sortir de la
 *     section. » — MODE LIBRE SUR TÉLÉPHONE (moins de 640 px) : la
 *     section n'est PLUS épinglée (elle occupe seulement la hauteur de
 *     son contenu, la page défile librement à travers) et l'anneau se
 *     tourne par BALAYAGE HORIZONTAL (glisser le doigt vers la gauche →
 *     carte suivante, vers la droite → carte précédente, avec une
 *     courte relance puis un arrêt sur la carte la plus proche). Le
 *     balayage vertical reste réservé au défilement de la page
 *     (touch-action: pan-y). À partir de 640 px, le trajet épinglé
 *     piloté par le défilement (TASK 111) est inchangé.
 *  2. « La carte présentée devant : on n'arrive pas à voir le contenu
 *     entier. Il y a une partie du texte du bottom qui est souvent
 *     cachée. Les cartes doivent être entièrement visibles. » — Sur
 *     téléphone, DEUX causes de coupe, toutes deux traitées :
 *     (a) le texte sortait de la carte : la carte est redimensionnée
 *     DONNÉE PAR LE CONTENU, 196 × 276 px (au lieu de 172 × 238) : la
 *     plus longue des dix cartes tient entière (hauteur mesurée
 *     nécessaire : 268 px) ;
 *     (b) la scène coupait la carte de devant : la perspective
 *     l'agrandit à l'écran (276 px → 343 px, facteur 1,24) alors que la
 *     scène ne mesurait que 300 px. La scène fait désormais 368 px
 *     (12 px de dégagement au-dessus et au-dessous de la carte
 *     projetée) ; le rayon est recalé pour que les cartes voisines
 *     restent visibles de part et d'autre SANS recouvrir la carte de
 *     devant. Sur tablette et bureau (205 × 272 dans une scène de
 *     440 px), la carte projetée (361 px) tient déjà entière et la plus
 *     haute carte demande 248 px : rien à changer.
 *  3. « Réduis la taille de l'étoile bonus » — l'étoile de la carte 09
 *     est plus petite : 50 px à partir de 640 px et 44 px sur téléphone
 *     (au lieu de 60 et 54 px).
 *  4. « Rassure-toi que le texte bonus ne déborde pas de l'étoile, que
 *     ça reste à l'intérieur » — le mot « BONUS » garde des lettres de
 *     même hauteur (15 unités, donc toujours lisibles) mais il est
 *     resserré (44 unités au lieu de 50) et remonté d'une unité.
 *     Contrôle au pixel sur capture (carte 09 en face, scripts
 *     qa-116-etoile.cjs puis etoile-analyse-116.py) : aucune lettre
 *     hors de l'étoile, et au moins 11 unités sur 100 entre une lettre
 *     et le bord extérieur de l'étoile (6 px sur téléphone, 7,5 px sur
 *     grand écran, carte de devant agrandie par la perspective).
 *
 * ADAPTATION au site (modèle d'origine 21st.dev, réécrit pour le
 * design system du projet) : Tailwind/tokens du site — numéro
 * font-display, badge BONUS.
 */

/* Géométrie responsive : desktop (à partir de 640 px) / mobile.
   `star` : côté de l'étoile « Bonus » (TASK 114), en px.
   MOBILE (TASK 116) : carte 196 × 276 px. La perspective AGRANDIT la
   carte de devant à l'écran (facteur persp / (persp - rayon), soit
   1,24 ici : 196 × 276 → 244 × 343 px) : la scène doit donc être plus
   haute que la carte projetée, sinon son overflow-hidden en coupe le
   haut et le bas. Le rayon (313) est calé pour que les cartes voisines
   ne recouvrent PAS la carte de devant (8 px entre elles, et la voisine
   reste derrière son plan) tout en restant visibles de part et d'autre
   (≈ 30 px de bande sur un écran de 320 px, 65 px sur un écran de
   390 px) ; la perspective est la même que sur grand écran (1600).
   Étoile 44 px, qui s'arrête à 50 px du haut de la carte (le titre ne
   commence qu'à 64 px).
   TASK 118 (instruction propriétaire) : « sur la carte 9, le badge
   étoile doit avoir la MÊME HAUTEUR que la numérotation de carte » —
   l'étoile passe à 28 px sur desktop comme mobile (text-[1.75rem] +
   leading-none du numéro = 28 px de hauteur de ligne) et vit sur la
   MÊME LIGNE que le numéro (top 20 px = padding p-5, voir
   .bonus-star dans globals.css) : la ligne de tête de la carte 09 se
   lit « 09 … ★ » sur une rangée alignée. */
const DESK = { cardW: 205, cardH: 272, radius: 395, persp: 1600, star: 28 };
const MOB = { cardW: 196, cardH: 276, radius: 313, persp: 1600, star: 28 };

/* TASK 116 — MODE LIBRE (balayage horizontal sur téléphone). */
/* Degrés d'anneau par pixel de glissement : ≈ 129 px de geste pour
   passer d'une carte à la suivante (36°). */
const DEG_PAR_PX = 0.28;
/* Durée de geste (ms) prise en compte pour la relance au relâchement. */
const RELANCE_MS = 220;
/* Déplacement horizontal (px) qui distingue un balayage d'un appui
   simple — en dessous, l'appui reste un clic sur la carte. */
const SEUIL_GLISSE = 7;

export interface GalleryItem {
  num: string;
  titre: string;
  corps: string;
  bonus?: boolean;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

type Geom = typeof DESK;

/* TASK 114 : ÉTOILE « BONUS » — cinq branches (rayon extérieur 46,
   rayon intérieur 55 %), pointes arrondies par le contour de même
   couleur (stroke-linejoin: round). Vue dans un repère 0–100. */
const STAR_POINTS =
  "50.00,4.00 64.87,29.53 93.75,35.79 74.06,57.82 77.04,87.21 " +
  "50.00,75.30 22.96,87.21 25.94,57.82 6.25,35.79 35.13,29.53";

/* Étoile « Bonus » : le mot est GRAVÉ au centre — une copie rouge
   foncé décalée vers le bas sous les lettres blanches donne le relief
   de la gravure ; textLength fixe la largeur du mot (il tient toujours
   dans l'étoile, quelle que soit la police disponible). Décorative :
   le libellé « Bonus » est porté par role="img" / aria-label. */
function BonusStar({ size }: { size: number }) {
  const texte = {
    x: 50,
    /* TASK 116 : le mot est remonté d'une unité (baseline à 50) et
       resserré (44 unités au lieu de 50, lettres de même hauteur) pour
       l'étoile plus petite : il reste entièrement dans le cœur rouge de
       l'étoile — contrôle au pixel : aucune lettre hors de l'étoile,
       au moins 11 unités sur 100 entre une lettre et le bord
       extérieur. */
    y: 50,
    textAnchor: "middle" as const,
    textLength: 44,
    lengthAdjust: "spacingAndGlyphs" as const,
  };
  return (
    <span
      className="bonus-star"
      role="img"
      aria-label="Bonus"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <polygon
          points={STAR_POINTS}
          fill="#ff0000"
          stroke="#ff0000"
          strokeWidth="7"
          strokeLinejoin="round"
        />
        <text {...texte} className="bonus-star-texte bonus-star-texte-fond">
          BONUS
        </text>
        <text {...texte} className="bonus-star-texte">
          BONUS
        </text>
      </svg>
    </span>
  );
}

export function CircularGallery({
  items,
  rideRef,
}: {
  items: GalleryItem[];
  /** enveloppe du trajet (hauteur 100svh + extra — à partir de 640 px) :
   *  l'avancement du défilement DANS cette enveloppe pilote la rotation
   *  01 → 10. */
  rideRef: React.RefObject<HTMLDivElement | null>;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const rotation = useRef(0);
  const [geom, setGeom] = useState<Geom>(DESK);
  /* TASK 113 : index de la CARTE DE DEVANT (face au visiteur) — tiré de
   *  la rotation ; SEUL le changement de valeur déclenche un re-render
   *  (React ignore les setState identiques), donc le re-render ne coûte
   *  qu'un changement de carte. */
  const [front, setFront] = useState(0);

  /* TASK 116 : MODE LIBRE (téléphone, moins de 640 px) — l'anneau se
     tourne au balayage horizontal ; à 640 px et plus, le trajet épinglé
     piloté par le défilement (TASK 111). */
  const [libre, setLibre] = useState(false);
  /* Un balayage horizontal est en cours (curseur + blocage du clic). */
  const [glisse, setGlisse] = useState(false);
  const geste = useRef<null | {
    id: number;
    x0: number;
    y0: number;
    dernierX: number;
    dernierT: number;
    v: number;
    parti: boolean;
  }>(null);
  /* Le relâchement vient de finir un balayage : le clic qui suit est
     avalé (sinon la carte survolée à l'arrivée s'amènerait devant). */
  const avaleClic = useRef(false);
  /* Rotation animée vers une carte (fin de balayage, clic, clavier). */
  const vise = useRef<null | {
    de: number;
    a: number;
    t0: number;
    duree: number;
  }>(null);
  const raf = useRef(0);

  const n = items.length;
  const anglePer = n > 0 ? 360 / n : 360;

  const paint = React.useCallback(() => {
    const ring = ringRef.current;
    if (!ring) return;
    ring.style.transform = `rotateY(${rotation.current.toFixed(2)}deg)`;
  }, []);

  /* TASK 113 : carte de devant = la plus proche de l'angle zéro (la
     rotation −i×anglePer met la carte i en face). En mode libre
     l'anneau tourne sans borne : le rang est ramené sur l'anneau
     (modulo le nombre de cartes). */
  const carteDevant = React.useCallback(
    (rot: number) => {
      const i = Math.round(-rot / anglePer);
      setFront(((i % n) + n) % n);
    },
    [n, anglePer],
  );

  /* TASK 111 — ROTATION PILOTÉE PAR LE DÉFILEMENT dans l'enveloppe du
     trajet (à partir de 640 px) : progression 0 → carte 01 en face ;
     progression 1 → carte 10 (la dernière) en face. La carte i est en
     face quand l'anneau vaut −i×anglePer : la rotation balaie donc
     −(n−1)×anglePer degrés, traversant les cartes UNE À UNE de façon
     circulaire. TASK 116 : inactif en mode libre. */
  useEffect(() => {
    if (libre) return;
    const wrapper = rideRef.current;
    if (!wrapper) return;
    let rafTrajet = 0;
    const update = () => {
      cancelAnimationFrame(rafTrajet);
      rafTrajet = requestAnimationFrame(() => {
        const rect = wrapper.getBoundingClientRect();
        const vh = window.innerHeight;
        const extra = Math.max(wrapper.offsetHeight - vh, 1);
        const progress = clamp(-rect.top / extra, 0, 1);
        rotation.current = -progress * (n - 1) * anglePer;
        paint();
        carteDevant(rotation.current);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(rafTrajet);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [paint, rideRef, n, anglePer, libre, carteDevant]);

  /* TASK 116 : mode selon la largeur de l'écran — téléphone (moins de
     640 px) → mode libre ; sinon trajet épinglé. Au passage en mode
     libre, toute rotation animée est arrêtée et l'anneau se pose sur la
     carte la plus proche ; au retour au trajet épinglé, l'effet
     ci-dessus recale la rotation sur la position de défilement. */
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    const maj = () => setLibre(!mq.matches);
    maj();
    mq.addEventListener("change", maj);
    return () => mq.removeEventListener("change", maj);
  }, []);
  useEffect(() => {
    if (!libre) return;
    vise.current = null;
    const cible = Math.round(rotation.current / anglePer) * anglePer;
    rotation.current = cible;
    paint();
    carteDevant(cible);
  }, [libre, anglePer, paint, carteDevant]);

  /* TASK 116 : boucle d'animation de la rotation (mode libre) —
     décélération douce jusqu'à l'angle visé ; la boucle s'arrête une
     fois la carte en face. */
  const imageRef = useRef<(t: number) => void>(() => {});
  useEffect(() => {
    const image = (t: number) => {
      raf.current = 0;
      const cible = vise.current;
      if (!cible) return;
      const k =
        cible.duree > 0 ? clamp((t - cible.t0) / cible.duree, 0, 1) : 1;
      rotation.current =
        cible.de + (cible.a - cible.de) * (1 - Math.pow(1 - k, 3));
      if (k >= 1) vise.current = null;
      paint();
      carteDevant(rotation.current);
      if (vise.current) raf.current = requestAnimationFrame(image);
    };
    imageRef.current = image;
    return () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [paint, carteDevant]);

  /* TASK 116 : amène l'anneau à un angle donné par une rotation animée
     (immédiate si le visiteur préfère les animations réduites). */
  const tournerVers = React.useCallback((a: number) => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    vise.current = {
      de: rotation.current,
      a,
      t0: performance.now(),
      duree: reduce ? 0 : Math.min(640, 220 + Math.abs(a - rotation.current) * 8),
    };
    if (!raf.current) raf.current = requestAnimationFrame((t) => imageRef.current(t));
  }, []);

  /* TASK 116 : clic (ou touche) sur une carte latérale en mode libre —
     l'anneau TOURNE jusqu'à elle par le chemin le plus court (l'anneau
     est cyclique : le même angle revient à chaque tour). */
  const amenerDevant = (i: number) => {
    let a = -i * anglePer;
    a += Math.round((rotation.current - a) / 360) * 360;
    tournerVers(a);
  };

  /* Géométrie responsive (les tailles sont posées en style inline). */
  useEffect(() => {
    const measure = () => {
      setGeom(window.matchMedia("(min-width: 640px)").matches ? DESK : MOB);
      paint();
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [paint]);

  /* TASK 114 (instruction propriétaire) : « lorsqu'on clique sur une
     carte qui n'est pas devant, la carte doit venir devant. Le cercle
     doit défiler pour que cette carte s'affiche en avant. » En trajet
     épinglé, l'anneau est piloté par la position de défilement dans
     l'enveloppe du trajet : amener la carte i devant revient à faire
     défiler la page jusqu'au point du trajet où l'avancement vaut
     i / (n−1) — la carte i y est exactement en face (rotation
     −i×anglePer). L'anneau TOURNE donc bien jusqu'à elle. Défilement
     natif doux (même appel que les liens de remontée du header /
     footer), instantané quand « prefers-reduced-motion » est actif.
     TASK 116 : en mode libre, plus de défilement — l'anneau tourne sur
     place (amenerDevant). */
  const bringToFront = (i: number) => {
    if (libre) {
      amenerDevant(i);
      return;
    }
    const wrapper = rideRef.current;
    if (!wrapper || n < 2) return;
    const extra = Math.max(wrapper.offsetHeight - window.innerHeight, 1);
    const top =
      wrapper.getBoundingClientRect().top +
      window.scrollY +
      (i / (n - 1)) * extra;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  };

  /* TASK 116 — BALAYAGE HORIZONTAL (mode libre). Le geste n'est pris en
     compte qu'après un déplacement horizontal manifeste (7 px, et plus
     large que haut) : en dessous, l'appui reste un simple clic. La
     scène laisse le défilement VERTICAL à la page (touch-action :
     pan-y) ; quand le navigateur prend la main pour défiler, il envoie
     pointercancel et l'anneau n'a pas bougé. La rotation SUIT le doigt
     (la carte de devant part dans le sens du geste), puis, au
     relâchement, une courte relance proportionnelle à la vitesse du
     geste amène l'anneau sur la carte la plus proche. */
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!libre || (e.pointerType === "mouse" && e.button !== 0)) return;
    vise.current = null;
    /* Un nouvel appui efface l'éventuel clic avalé resté en attente. */
    avaleClic.current = false;
    geste.current = {
      id: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      dernierX: e.clientX,
      dernierT: e.timeStamp,
      v: 0,
      parti: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = geste.current;
    if (!g || g.id !== e.pointerId) return;
    if (!g.parti) {
      const dx0 = e.clientX - g.x0;
      if (Math.abs(dx0) < SEUIL_GLISSE || Math.abs(dx0) <= Math.abs(e.clientY - g.y0))
        return;
      g.parti = true;
      setGlisse(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* ignoré */
      }
      /* Le déplacement déjà accompli depuis l'appui est appliqué d'un
         coup : la carte part sans à-coup. */
      rotation.current += dx0 * DEG_PAR_PX;
    } else {
      rotation.current += (e.clientX - g.dernierX) * DEG_PAR_PX;
    }
    const dt = Math.max(1, e.timeStamp - g.dernierT);
    g.v = g.v * 0.7 + ((e.clientX - g.dernierX) / dt) * 0.3;
    g.dernierX = e.clientX;
    g.dernierT = e.timeStamp;
    paint();
    carteDevant(rotation.current);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = geste.current;
    if (!g || g.id !== e.pointerId) return;
    geste.current = null;
    if (!g.parti) return;
    setGlisse(false);
    avaleClic.current = true;
    /* pointercancel = le navigateur a pris le geste (défilement
       vertical) : pas de relance, arrêt sur la carte la plus proche. */
    const relance =
      e.type === "pointerup" ? g.v * RELANCE_MS * DEG_PAR_PX : 0;
    const projete = rotation.current + clamp(relance, -anglePer * 2, anglePer * 2);
    tournerVers(Math.round(projete / anglePer) * anglePer);
  };

  /* Le clic qui suit un balayage est avalé (la carte sur laquelle le
     doigt s'est arrêté n'est pas une carte choisie). */
  const onClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!avaleClic.current) return;
    avaleClic.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  /* TASK 116 : clavier en mode libre — flèche droite / gauche : carte
     suivante / précédente. */
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!libre || n < 2) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      amenerDevant((front + 1) % n);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      amenerDevant((front + n - 1) % n);
    }
  };

  return (
    <div
      ref={stageRef}
      role="region"
      aria-label="Galerie des points inclus dans le programme"
      data-mode={libre ? "libre" : "trajet"}
      tabIndex={libre ? 0 : undefined}
      className={cn(
        "relative h-[368px] w-full select-none overflow-hidden sm:h-[440px]",
        libre && "touch-pan-y",
        libre && !glisse && "cursor-grab",
        glisse && "cursor-grabbing",
      )}
      style={{ perspective: `${geom.persp}px` }}
      onPointerDown={libre ? onPointerDown : undefined}
      onPointerMove={libre ? onPointerMove : undefined}
      onPointerUp={libre ? onPointerUp : undefined}
      onPointerCancel={libre ? onPointerUp : undefined}
      onClickCapture={onClickCapture}
      onKeyDown={onKeyDown}
    >
      <div
        ref={ringRef}
        className="absolute inset-0 [transform-style:preserve-3d]"
      >
        {items.map((item, i) => {
          /* TASK 114 : seule une carte qui n'est PAS devant se laisse
             cliquer (elle vient alors à l'avant) ; la carte de devant
             n'est pas un bouton. */
          const cliquable = i !== front;
          return (
            <div
              key={item.num}
              className={cn(
                "absolute left-1/2 top-1/2 [backface-visibility:hidden]",
                cliquable && "cursor-pointer",
              )}
              style={{
                width: geom.cardW,
                height: geom.cardH,
                marginLeft: -geom.cardW / 2,
                marginTop: -geom.cardH / 2,
                transform: `rotateY(${i * anglePer}deg) translateZ(${geom.radius}px)`,
              }}
              role={cliquable ? "button" : undefined}
              tabIndex={cliquable ? 0 : undefined}
              aria-label={
                cliquable
                  ? `Mettre en avant : ${item.num}, ${item.titre}`
                  : undefined
              }
              onClick={cliquable ? () => bringToFront(i) : undefined}
              onKeyDown={
                cliquable
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        bringToFront(i);
                      }
                    }
                  : undefined
              }
            >
              {/* TASK 111 : carte en EFFET TRANSPARENT avec des BORDS
                  ARRONDIS — et TOUJOURS PLEINEMENT OPAQUE (plus aucun
                  fondu/flou : la lisibilité est garantie en défilement).
                  TASK 113 : la carte DE DEVANT (i === front) se transforme
                  en EFFET GLACE/VERRE (.glass-card-front — translucide,
                  flou d'arrière-plan, liseré lumineux) ; au SURVOL de
                  n'importe quelle carte : anneau néon DÉGRADÉ ROUGE→BLEU
                  + lueurs + teintes néon à l'intérieur (.neon-card). */}
              <div
                className={cn(
                  "neon-card relative flex h-full w-full flex-col rounded-[14px] border border-grey-line bg-white/55 p-5 shadow-[0_18px_50px_-22px_rgba(0,0,0,0.35)] transition-[background-color,border-color,box-shadow] duration-500",
                  i === front && "glass-card-front",
                )}
              >
                {/* TASK 114 : NUMÉRO EN ROUGE (instruction : « je veux
                    que les numéros des cartes soient en couleur rouge »). */}
                <span className="font-display text-[1.75rem] font-medium leading-none text-red-button">
                  {item.num}
                </span>
                {/* TASK 114 : ÉTOILE « BONUS » posée sur l'angle
                    supérieur droit de la carte (à la place de la
                    pastille « Bonus ») — « dans cette étoile-là sera
                    gravé Bonus, simplement ». */}
                {item.bonus ? <BonusStar size={geom.star} /> : null}
                <h3 className="mt-4 font-display text-[1.0625rem] font-medium leading-[1.15] text-black">
                  {item.titre}
                </h3>
                <p className="mt-2 text-[0.8125rem] leading-[1.5] text-grey-mid">
                  {item.corps}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
