"use client";

import React, { useEffect, useRef, useState } from "react";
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
 *     ne tenaient plus dedans. Nouvelle construction :
 *     - la carte de devant n'a PLUS de hauteur imposée : elle prend la
 *       hauteur de son contenu (avatar, citation entière, attribution)
 *       — rien ne peut être coupé ;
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
};

/** Carte interne : témoin + clé de rotation (régénérée à chaque
 *  déplacement pour que React rejoue la transition des cartes déplacées). */
type CardItem = TemoignageItem & { key: number };

const SQRT_5000 = Math.sqrt(5000);

/* TASK 111 (instruction propriétaire) : les cartes gardent leur
   forme d'octogone (chanfrein sur l'angle SUPÉRIEUR DROIT) avec des
   COINS LÉGÈREMENT ARRONDIS — les trois autres angles en border-radius,
   et les DEUX coins du segment supérieur droit légèrement arrondis
   aussi. Généré en path() px. TASK 114 : la carte n'est plus carrée —
   le path reçoit la LARGEUR et la HAUTEUR réelles de chaque carte. */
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
   1 = voisine, 2 = fond). Échelle décroissante → les cartes latérales
   sont plus petites que la carte de devant ; elles remontent et
   s'inclinent légèrement en éventail (le coin extérieur dépasse en
   haut). x1 / x2 : décalages horizontaux mesurés (voir plus bas). */
function poseFor(rank: number, side: number, x1: number, x2: number) {
  if (rank === 0) return { x: 0, y: 0, rot: 0, scale: 1, z: 10 };
  if (rank === 1) {
    return { x: side * x1, y: -14, rot: side * -2.5, scale: 0.86, z: 5 };
  }
  return { x: side * x2, y: -26, rot: side * -5, scale: 0.74, z: 2 };
}

interface TestimonialCardProps {
  position: number;
  testimonial: TemoignageItem;
  handleMove: (steps: number) => void;
  /** décalages horizontaux (px) des voisines et des cartes du fond */
  x1: number;
  x2: number;
}

const TestimonialCard: React.FC<TestimonialCardProps> = ({
  position,
  testimonial,
  handleMove,
  x1,
  x2,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const isCenter = position === 0;
  const pose = poseFor(Math.abs(position), position < 0 ? -1 : 1, x1, x2);

  /* TASK 114 : la découpe octogonale suit les dimensions RÉELLES de la
     carte (hauteur libre = celle du contenu) — mesurées une fois par
     resize (ResizeObserver), jamais par image. */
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
        /* TASK 114 : largeur libre (80 % du conteneur, 680 px au plus) et
           hauteur NATURELLE du contenu — plus aucune taille fixe. */
        width: "min(80%, 680px)",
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
  /* TASK 114 : décalages horizontaux des cartes latérales, calculés
     depuis la largeur du conteneur pour que la pile s'arrête EXACTEMENT
     aux marges du site (règle Task 113 : « ça doit respecter le margin
     du site ») :
     - carte de devant : min(80 % du conteneur, 680 px) ;
     - voisines (échelle 0,86, inclinées 2,5°) : elles dépassent de la
       carte de devant sans coller la marge (72 % du libre disponible) ;
     - cartes du fond (échelle 0,74, inclinées 5°) : elles vont jusqu'à
       2 px de la marge, pour rester visibles au-delà des voisines.
     Le débordement d'une carte inclinée dépend de sa hauteur : la
     demi-largeur occupée tient compte de l'inclinaison (hauteur la plus
     grande de la pile). À zéro (avant la mesure), les cartes latérales
     sont centrées derrière la carte de devant : aucun débordement au
     premier affichage, puis l'éventail s'ouvre en douceur. */
  const rootRef = useRef<HTMLDivElement>(null);
  const [offsets, setOffsets] = useState({ x1: 0, x2: 0 });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    /* Demi-largeur occupée par une carte inclinée (échelle s, angle a)
       de hauteur libre h. */
    const extent = (wf: number, h: number, s: number, a: number) =>
      (s * (wf * Math.cos(a) + h * Math.sin(a))) / 2;
    const measure = () => {
      const cw = root.clientWidth;
      const half = cw / 2;
      const wf = Math.min(cw * 0.8, 680);
      let hMax = 0;
      for (const el of Array.from(root.children)) {
        hMax = Math.max(hMax, (el as HTMLElement).offsetHeight);
      }
      const x1 = Math.round(
        Math.max(0, (half - extent(wf, hMax, 0.86, 0.0436) - 2) * 0.72),
      );
      const x2 = Math.round(
        Math.max(0, half - extent(wf, hMax, 0.74, 0.0873) - 2),
      );
      setOffsets((prev) =>
        prev.x1 === x1 && prev.x2 === x2 ? prev : { x1, x2 },
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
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
      {/* TASK 114 : plus de scène à hauteur fixe ni de débordement
          masqué — les cartes sont superposées dans UNE seule cellule de
          grille et étirées à la hauteur de la PLUS HAUTE (justify-items
          centre horizontalement, l'alignement vertical reste en
          « stretch » par défaut) : toutes les cartes ont exactement la
          même taille, donc les cartes latérales, réduites par leur
          échelle, sont forcément PLUS PETITES que la carte de devant
          dans les deux dimensions — même quand la citation de devant est
          plus courte que celle d'une carte latérale. Le fond gris vit sur
          toute la section (page d'accueil). */}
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
