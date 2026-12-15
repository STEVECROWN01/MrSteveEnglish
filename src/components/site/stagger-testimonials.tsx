"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * SECTION TÉMOIGNAGES — PILE DE CARTES « STAGGER » (TASK 109 —
 * instruction propriétaire : refonte du design de la section
 * Témoignages sur le modèle du composant stagger-testimonials : cartes
 * en octogone posées en pile, la carte CENTRALE en vedette (fond noir
 * plein, texte blanc), les autres en papier blanc légèrement tournées ;
 * boutons chevrons gauche/droite ; un clic sur une carte latérale la
 * ramène au centre).
 *
 * CONTENU — citations entre guillemets français « » (instruction
 * propriétaire). TASK 110 : « rédige des témoignages très propre par
 * défaut » — 5 cartes : Sarah, David, Michael (avatars réels
 * publiés), le professionnel ~40 ans et le cas-type Aminata
 * (monogrammes) ; citations complètes rédigées propre.
 *
 * TASK 110-ter — PILE SYMÉTRIQUE : pour un nombre IMPAIR de cartes,
 * la formule d'origine (index − (L+1)/2) déséquilibre la pile ; elle
 * est corrigée en index − (L−1)/2 → positions -2/-1/0/+1/+2, la carte
 * vedette exactement au centre avec autant de cartes de chaque côté.
 *
 * TASK 114 (instructions propriétaire) — DEUX RETOURS SUR LA PILE :
 *  1. « Tout le texte entier des cartes ne s'affiche pas… ce n'est pas
 *     logique… rassure-toi que tout le contenu des cartes soit
 *     entièrement visible. Il n'y aura pas de contenu découpé ou
 *     caché » + « les cartes de part et d'autre doivent être
 *     inférieures de taille par rapport à la carte qui est présentée
 *     en avant ». La cause : des cartes CARRÉES à taille FIXE (320 /
 *     250 px) dans une scène à hauteur fixe — les citations complètes
 *     ne tenaient plus dedans. Ce qui reste en vigueur :
 *     - les cartes latérales portent le MÊME contenu complet, réduit
 *       par une échelle (86 % pour les voisines, 74 % pour les deux
 *       cartes du fond) : elles sont donc plus PETITES que la carte de
 *       devant et dépassent de chaque côté d'elle ;
 *     - plus aucune scène à hauteur fixe ni de débordement masqué
 *       (overflow-hidden supprimé) : les cartes s'arrêtent aux marges
 *       du site (décalages calculés depuis la largeur du conteneur,
 *       règle Task 113 conservée) ;
 *     - les boutons sont rangés SOUS la pile, en flux — ils ne
 *       recouvrent plus le bas de la carte de devant.
 *  2. Le fond gris vit sur TOUTE la section (page d'accueil), plus
 *     seulement derrière les cartes.
 *
 * TASK 115 (instruction propriétaire) — RETOUR AUX CARTES CARRÉES :
 *  « pourquoi tu as rallongé les cartes ???? ramène les à leur état
 *  carré précédent.. tout en t'assurant que leur taille permet à leur
 *  contenu d'être entièrement visible ». La Task 114 avait supprimé la
 *  hauteur fixe : les cartes étaient devenues larges et basses. Elles
 *  sont de nouveau CARRÉES (même largeur et même hauteur) et
 *  reprennent leur taille d'avant (320 px à partir de 640 px, 250 px en
 *  dessous) — mais ce côté n'est plus FIXE : il est MESURÉ. Si la
 *  citation la plus longue ne tient pas dans le carré de départ, le côté
 *  grandit (par pas de 1 px, recherche par dichotomie) jusqu'au plus
 *  petit carré où le contenu de chacune des cinq cartes tient entier,
 *  sans jamais dépasser la largeur du conteneur du site (règle Task
 *  113 : les cartes respectent les marges). La mesure a lieu avant le
 *  premier affichage (aucun saut visible) et est refaite quand la
 *  largeur de la page ou les polices changent. Seul cas limite — un
 *  écran si étroit que la citation la plus longue ne tient pas dans un
 *  carré de toute la largeur du conteneur : la carte garde cette
 *  largeur et prend la hauteur de son contenu (rien n'est coupé, mais
 *  elle est alors plus haute que large).
 *
 * TASK 130 (instruction propriétaire : « je veux qu'on ait au total sept
 *  témoignages… sept cartes de témoignages dans la section ») : SEPT
 *  cartes = pile symétrique à TROIS RANGS par côté (positions −3…+3).
 *  AVANT, poseFor plafonnait au rang 2 : une 7e carte (rang 3) aurait
 *  pris EXACTEMENT la pose du rang 2 — pile cachée derrière elle,
 *  invisible. NOUVEAU rang 3 : carte du fond de la pile — plus petite
 *  (échelle 0,62), plus haute (−38 px), plus inclinée (7°), décalée
 *  jusqu'à la marge du conteneur ; le rang 2 RECULE vers l'intérieur
 *  (interpolation entre les positions des rangs 1 et 3) pour que le
 *  rang 3 dépasse nettement au-delà de lui. À 5 cartes ou moins, le
 *  rang 2 reste à la marge comme avant : le rendu des piles ≤ 5 cartes
 *  est INCHANGÉ au pixel (les rangs 0/1/2 et les décalages x1/x2
 *  conservent leurs formules d'origine).
 *
 * ADAPTATION des tokens shadcn du composant d'origine vers le design
 * system du site (globals.css) : bg-primary → noir pur (l'accent rouge
 * reste réservé aux CTA), bg-card → blanc, border-border → #e5e5ea.
 * ChevronLeft/ChevronRight de lucide-react sont redessinés en SVG
 * inline (aucune dépendance ajoutée).
 */

export type TemoignageItem = {
  /** Prénom / identité du témoin (ex. « Sarah »). */
  nom: string;
  /** Métier + niveau, affiché sous le nom. */
  niveau: string;
  /** Témoignage RÉEL, déjà entre guillemets français « … ». */
  quote: string;
  /** Avatar publié (null → monogramme d'initiale). */
  avatar: string | null;
  avatarAlt?: string;
  /** Initiale du monogramme quand aucun avatar n'est publié. */
  initiale: string;
  /** TASK 131 : note sur 5 donnée par le témoin (ex. 4,5) — nourrit la
   *  MOYENNE affichée dans le bloc d'avis du hero (moyenne VRAIE des
   *  avis, mise à jour en temps réel). Optionnelle : un avis sans note
   *  compte dans le nombre total de témoignages (synchronisé) mais pas
   *  dans la moyenne. */
  note?: number;
};

/** Carte interne : témoin + clé de rotation (régénérée à chaque
 *  déplacement pour que React rejoue la transition des cartes déplacées). */
type CardItem = TemoignageItem & { key: number };

const SQRT_5000 = Math.sqrt(5000);

/* TASK 111 (instruction propriétaire) : les cartes gardent leur
   forme d'octogone (chanfrein sur l'angle SUPÉRIEUR DROIT) avec des
   COINS LÉGÈREMENT ARRONDIS — les trois autres angles en border-radius,
   et les DEUX coins du segment supérieur droit légèrement arrondis
   aussi. Généré en path() px. TASK 115 : la carte est de nouveau
   CARRÉE (largeur = hauteur = côté mesuré) ; le path reçoit les
   dimensions réelles de la carte (au cas limite où elle est plus haute
   que large). */
function octogoneArrondi(w: number, h: number, cut = 50, r1 = 12, r2 = 8) {
  const D = Math.SQRT1_2 * r2; /* décalage 45° aux coins du chanfrein */
  const a = `A ${r1} ${r1} 0 0 1`; /* arc de quart de cercle */
  return [
    `M ${r1} 0`,
    `L ${w - cut - r2} 0`,
    `Q ${w - cut} 0 ${w - cut + D} ${D}`, /* 1er coin du segment */
    `L ${w - D} ${cut - D}`,
    `Q ${w} ${cut} ${w} ${cut + r2}`, /* 2e coin du segment */
    `L ${w} ${h - r1}`,
    `${a} ${w - r1} ${h}`,
    `L ${r1} ${h}`,
    `${a} 0 ${h - r1}`,
    `L 0 ${r1}`,
    `${a} ${r1} 0`,
    "Z",
  ].join(" ");
}

/* TASK 114 : pose d'une carte selon son rang dans la pile (0 = devant,
   1 = voisine, 2 = fond, 3 = tout au fond — Task 130, 7 cartes).
   Échelle décroissante → les cartes latérales
   sont plus petites que la carte de devant ; elles remontent et
   s'inclinent légèrement en éventail (le coin extérieur dépasse en
   haut). x1 / x2 / x3 : décalages horizontaux mesurés (voir plus
   bas). */
function poseFor(
  rank: number,
  side: number,
  x1: number,
  x2: number,
  x3: number,
) {
  if (rank === 0) return { x: 0, y: 0, rot: 0, scale: 1, z: 10 };
  if (rank === 1) {
    return { x: side * x1, y: -14, rot: side * -2.5, scale: 0.86, z: 5 };
  }
  if (rank === 2) {
    return { x: side * x2, y: -26, rot: side * -5, scale: 0.74, z: 2 };
  }
  /* TASK 130 : carte du FOND de la pile (rang 3 — 7 cartes) — la
     plus petite, la plus haute, la plus inclinée ; z le plus bas. */
  return { x: side * x3, y: -38, rot: side * -7, scale: 0.62, z: 1 };
}

/* TASK 115 : côté de DÉPART des cartes carrées — celui de l'état
   précédent (320 px à partir de 640 px, 250 px en dessous) — et plafond
   sur grand écran (la citation la plus longue tient bien avant). */
const COTE_DEPART = { bureau: 320, mobile: 250 };
const COTE_MAX = 560;

/* TASK 115 : dimensions communes aux cinq cartes. h = null → hauteur
   naturelle (cas limite : la citation la plus longue ne tient pas dans
   un carré de toute la largeur du conteneur). */
type CoteCarte = { w: number; h: number | null };

interface TestimonialCardProps {
  position: number;
  testimonial: TemoignageItem;
  handleMove: (steps: number) => void;
  /** décalages horizontaux (px) des voisines et des cartes du fond */
  x1: number;
  x2: number;
  /** TASK 130 : décalage horizontal (px) du 3e rang (7 cartes). */
  x3: number;
  /** TASK 115 : côté mesuré des cartes (null → avant la mesure). */
  cote: CoteCarte | null;
}

const TestimonialCard: React.FC<TestimonialCardProps> = ({
  position,
  testimonial,
  handleMove,
  x1,
  x2,
  x3,
  cote,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const isCenter = position === 0;
  const pose = poseFor(Math.abs(position), position < 0 ? -1 : 1, x1, x2, x3);

  /* TASK 114 : la découpe octogonale suit les dimensions RÉELLES de la
     carte — mesurées à chaque changement de taille (ResizeObserver),
     jamais par image. */
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (!w || !h) return;
      const phone = w < 360;
      el.style.clipPath = `path("${octogoneArrondi(
        w,
        h,
        50,
        phone ? 10 : 12,
        phone ? 6 : 8,
      )}")`;
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      onClick={() => {
        if (!isCenter) handleMove(position);
      }}
      role={isCenter ? undefined : "button"}
      tabIndex={isCenter ? undefined : 0}
      aria-label={
        isCenter ? undefined : `Afficher le témoignage de ${testimonial.nom}`
      }
      onKeyDown={
        isCenter
          ? undefined
          : (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleMove(position);
              }
            }
      }
      className={cn(
        "relative col-start-1 row-start-1 flex flex-col border-2 p-5 transition-[transform,background-color,border-color,color,filter] duration-500 ease-in-out motion-reduce:transition-none sm:p-8",
        isCenter
          ? "z-10 border-primary bg-primary text-primary-foreground"
          : "cursor-pointer border-border bg-card text-card-foreground hover:border-primary/50 focus-visible:border-primary",
      )}
      /* Rang dans la pile (0 = devant) — repère de mesure et de test. */
      data-temoin-rank={Math.abs(position)}
      data-temoin-nom={testimonial.nom}
      style={{
        /* TASK 115 : carte CARRÉE de côté mesuré (largeur = hauteur).
           Avant la mesure (cote null — premier rendu) : le côté de
           départ, borné à la largeur du conteneur. Cas limite (h null) :
           largeur du conteneur, hauteur naturelle du contenu. */
        ...(cote
          ? { width: cote.w, ...(cote.h === null ? {} : { height: cote.h }) }
          : { width: "min(320px, 100%)", aspectRatio: "1 / 1" }),
        zIndex: pose.z,
        transform: `translate(${pose.x}px, ${pose.y}px) rotate(${pose.rot}deg) scale(${pose.scale})`,
        borderRadius: 12,
        /* TASK 114 : ombre portée douce qui suit la découpe (drop-shadow
           s'applique APRÈS le clip-path, contrairement à box-shadow). */
        filter: isCenter
          ? "drop-shadow(0 18px 26px rgba(0, 0, 0, 0.20))"
          : "drop-shadow(0 8px 14px rgba(0, 0, 0, 0.10))",
      }}
    >
      {/* Détail d'origine : fin trait diagonal posé sur le chanfrein
          haut-droit de la carte. */}
      <span
        className="absolute block origin-top-right rotate-45 bg-border"
        style={{ right: -2, top: 48, width: SQRT_5000, height: 2 }}
      />
      {/* Portrait du témoin (avatar publié ou monogramme d'initiale) —
          TASK 111 : coins ARRONDIS (rounded-[8px]). */}
      {testimonial.avatar ? (
        <img
          src={testimonial.avatar}
          alt={testimonial.avatarAlt ?? testimonial.nom}
          width={48}
          height={56}
          /* TASK 110 : eager — les cartes latérales sont amenées au
             centre au clic : leurs avatars doivent être prêts SANS
             pop-in (fichiers locaux légers, 3 seulement). */
          loading="eager"
          decoding="async"
          className="mb-3 h-12 w-10 rounded-[8px] bg-muted object-cover object-top sm:mb-4 sm:h-14 sm:w-12"
          style={{ boxShadow: "3px 3px 0px var(--background)" }}
        />
      ) : (
        <span
          aria-hidden="true"
          className="mb-3 flex h-12 w-10 items-center justify-center rounded-[8px] bg-primary font-display text-[1.125rem] font-medium text-primary-foreground sm:mb-4 sm:h-14 sm:w-12 sm:text-[1.375rem]"
          style={{ boxShadow: "3px 3px 0px var(--background)" }}
        >
          {testimonial.initiale}
        </span>
      )}
      <h3
        className={cn(
          "text-sm font-medium leading-[1.45] sm:text-xl sm:leading-[1.4]",
          isCenter ? "text-primary-foreground" : "text-foreground",
        )}
      >
        {testimonial.quote}
      </h3>
      {/* TASK 111 (instruction propriétaire) : l'attribution vit EN FLUX
          juste sous la citation (mt-4/mt-5), jamais épinglée au bas. */}
      <p
        className={cn(
          "mt-4 text-xs italic leading-snug sm:mt-5 sm:text-sm",
          isCenter ? "text-primary-foreground/80" : "text-muted-foreground",
        )}
      >
        — {testimonial.nom}, {testimonial.niveau}
      </p>
    </div>
  );
};

export const StaggerTestimonials: React.FC<{
  items: TemoignageItem[];
}> = ({ items }) => {
  /* TASK 115 : côté des cartes (mesuré) et décalages horizontaux des
     cartes latérales, calculés depuis la largeur du conteneur pour que
     la pile s'arrête EXACTEMENT aux marges du site (règle Task 113 :
     « ça doit respecter le margin du site ») :
     - voisines (échelle 0,86, inclinées 2,5°) : elles dépassent de la
       carte de devant sans coller la marge (72 % du libre disponible) ;
     - cartes du 2e rang (échelle 0,74, inclinées 5°) : à 5 cartes ou
       moins elles vont jusqu'à 2 px de la marge pour rester visibles
       au-delà des voisines (formule d'origine, INCHANGÉE) ;
     - TASK 130 — 7 cartes : le 3e rang (échelle 0,62, incliné 7°) va
       jusqu'à 2 px de la marge, et le 2e rang RECULE vers l'intérieur
       (milieu exact des positions des rangs 1 et 3) pour que le 3e
       rang dépasse nettement au-delà de lui.
     Le débordement d'une carte inclinée dépend de sa taille : la
     demi-largeur occupée tient compte de l'inclinaison. À zéro (avant
     la mesure), les cartes latérales sont centrées derrière la carte de
     devant : aucun débordement au premier affichage, puis l'éventail
     s'ouvre en douceur. */
  const rootRef = useRef<HTMLDivElement>(null);
  const [cote, setCote] = useState<CoteCarte | null>(null);
  const [offsets, setOffsets] = useState({ x1: 0, x2: 0, x3: 0 });

  /* TASK 115 : mesure AVANT le premier affichage (useLayoutEffect) —
     la page n'est jamais montrée avec les cartes de départ trop
     petites. La mesure écrit les dimensions d'essai directement sur les
     cartes (aucun rendu intermédiaire), puis le résultat passe dans
     l'état du composant. Elle est refaite quand la largeur du conteneur
     change (ResizeObserver), quand l'écran passe d'un format à l'autre
     (breakpoint 640 px : taille de départ et typographie changent) et
     quand les polices sont chargées. */
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let raf = 0;

    const mesurer = () => {
      raf = 0;
      const cw = root.clientWidth;
      const cartes = Array.from(root.children) as HTMLElement[];
      if (!cw || cartes.length === 0) return;
      const telephone = window.matchMedia("(max-width: 639px)").matches;
      const plafond = Math.min(cw, COTE_MAX);
      const depart = Math.min(
        telephone ? COTE_DEPART.mobile : COTE_DEPART.bureau,
        plafond,
      );
      const margeBas =
        parseFloat(getComputedStyle(cartes[0]).paddingBottom) || 0;

      /* Le contenu de chaque carte tient-il dans un carré de côté s ?
         Les cartes sont mises aux dimensions d'essai, puis on compare le
         bas de la dernière ligne (attribution) au bas de la zone de
         texte — la carte moins sa marge intérieure basse. */
      const essai = (s: number) => {
        for (const c of cartes) {
          c.style.width = `${s}px`;
          c.style.height = `${s}px`;
        }
        return cartes.every((c) => {
          const derniere = c.lastElementChild as HTMLElement | null;
          if (!derniere) return true;
          return (
            derniere.offsetTop + derniere.offsetHeight <=
            c.clientHeight - margeBas + 0.5
          );
        });
      };

      let mesure: CoteCarte;
      if (essai(depart)) {
        mesure = { w: depart, h: depart };
      } else if (!essai(plafond)) {
        /* Cas limite : même tout large, le contenu ne tient pas dans un
           carré → carte de toute la largeur, hauteur du contenu. */
        mesure = { w: plafond, h: null };
      } else {
        /* Plus petit côté qui convient : le contenu tient d'autant mieux
           que la carte est large, donc la recherche par dichotomie
           s'applique. */
        let bas = depart;
        let haut = plafond;
        while (haut - bas > 1) {
          const milieu = (bas + haut) >> 1;
          if (essai(milieu)) haut = milieu;
          else bas = milieu;
        }
        mesure = { w: haut, h: haut };
      }

      /* Les cartes reprennent les dimensions retenues (la dernière
         dimension d'essai n'est pas forcément la bonne). */
      for (const c of cartes) {
        c.style.width = `${mesure.w}px`;
        c.style.height = mesure.h === null ? "" : `${mesure.h}px`;
      }
      let hMax = mesure.h ?? 0;
      for (const c of cartes) hMax = Math.max(hMax, c.offsetHeight);

      /* Demi-largeur occupée par une carte inclinée (échelle s, angle a)
         de hauteur h. */
      const extent = (wf: number, h: number, s: number, a: number) =>
        (s * (wf * Math.cos(a) + h * Math.sin(a))) / 2;
      const demi = cw / 2;
      const x1 = Math.round(
        Math.max(0, (demi - extent(mesure.w, hMax, 0.86, 0.0436) - 2) * 0.72),
      );
      /* 2e rang : à la MARGE (formule d'origine — piles ≤ 5 cartes,
      rendu inchangé au pixel)… */
      const x2Marge = Math.round(
        Math.max(0, demi - extent(mesure.w, hMax, 0.74, 0.0873) - 2),
      );
      /* …ou RECULÉ vers l'intérieur avec 7 cartes (Task 130) :
      interpolation au milieu entre les positions des rangs 1 et 3 —
      le 3e rang dépasse alors nettement au-delà du 2e. */
      /* TASK 130 : 3e rang — jusqu'à 2 px de la marge du conteneur
      (7° d'inclinaison = 0,1222 rad). */
      const x3 = Math.round(
        Math.max(0, demi - extent(mesure.w, hMax, 0.62, 0.1222) - 2),
      );
      const x2 =
        items.length > 5
          ? Math.round(x1 + (x3 - x1) * 0.5)
          : x2Marge;
      setCote((prev) =>
        prev && prev.w === mesure.w && prev.h === mesure.h ? prev : mesure,
      );
      setOffsets((prev) =>
        prev.x1 === x1 && prev.x2 === x2 && prev.x3 === x3
          ? prev
          : { x1, x2, x3 },
      );
    };

    mesurer();
    /* Le recalcul après un changement de taille est remis à l'image
       suivante : les dimensions d'essai ne sont jamais écrites pendant
       la livraison du ResizeObserver (aucune boucle de notification). */
    const ro = new ResizeObserver(() => {
      if (!raf) raf = requestAnimationFrame(mesurer);
    });
    ro.observe(root);
    const mq = window.matchMedia("(min-width: 640px)");
    mq.addEventListener("change", mesurer);
    document.fonts?.ready.then(mesurer).catch(() => {});

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mq.removeEventListener("change", mesurer);
    };
  }, []);

  const [list, setList] = useState<CardItem[]>(() =>
    items.map((t, i) => ({ ...t, key: i })),
  );

  /* Rotation de la pile : steps > 0 → les cartes du devant partent à
     droite ; steps < 0 → l'inverse. La clé est régénérée pour que
     React anime les cartes déplacées. */
  const handleMove = (steps: number) => {
    setList((prev) => {
      const newList = [...prev];
      if (steps > 0) {
        for (let i = steps; i > 0; i--) {
          const item = newList.shift();
          if (!item) return prev;
          newList.push({ ...item, key: Math.random() });
        }
      } else {
        for (let i = steps; i < 0; i++) {
          const item = newList.pop();
          if (!item) return prev;
          newList.unshift({ ...item, key: Math.random() });
        }
      }
      return newList;
    });
  };

  return (
    <div className="w-full">
      {/* TASK 115 : les cartes sont superposées dans UNE seule cellule de
          grille, toutes CARRÉES et de même côté — donc les cartes
          latérales, réduites par leur échelle, sont forcément PLUS
          PETITES que la carte de devant dans les deux dimensions. TASK
          114 : plus de scène à hauteur fixe ni de débordement masqué ;
          le fond gris vit sur toute la section (page d'accueil). */}
      <div
        ref={rootRef}
        className="grid w-full justify-items-center pb-6 pt-8 sm:pb-8 sm:pt-10"
      >
        {list.map((testimonial, index) => {
          /* TASK 110-ter : (L−1)/2 pour un nombre impair — pile
             symétrique (−2/−1/0/+1/+2 à 5 cartes), la carte vedette
             au centre exact. */
          const position =
            list.length % 2
              ? index - (list.length - 1) / 2
              : index - list.length / 2;
          return (
            <TestimonialCard
              key={testimonial.key}
              testimonial={testimonial}
              handleMove={handleMove}
              position={position}
              x1={offsets.x1}
              x2={offsets.x2}
              x3={offsets.x3}
              cote={cote}
            />
          );
        })}
      </div>
      {/* TASK 114 : les deux boutons de navigation sont rangés SOUS la
          pile, en flux — ils ne recouvrent plus la carte de devant.
          TASK 111 : coins arrondis (rounded-[12px]). */}
      <div className="mt-4 flex justify-center gap-2 sm:mt-6">
        <button
          onClick={() => handleMove(-1)}
          className={cn(
            "flex h-14 w-14 items-center justify-center rounded-[12px] text-2xl transition-colors",
            "bg-background border-2 border-border hover:bg-primary hover:text-primary-foreground",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          )}
          aria-label="Témoignage précédent"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-7 w-7"
            aria-hidden="true"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <button
          onClick={() => handleMove(1)}
          className={cn(
            "flex h-14 w-14 items-center justify-center rounded-[12px] text-2xl transition-colors",
            "bg-background border-2 border-border hover:bg-primary hover:text-primary-foreground",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          )}
          aria-label="Témoignage suivant"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-7 w-7"
            aria-hidden="true"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
    </div>
  );
};
