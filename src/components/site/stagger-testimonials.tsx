"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * SECTION TÉMOIGNAGES — CAROUSEL « STAGGER » (TASK 109 — instruction
 * propriétaire : refonte du design de la section Témoignages sur le
 * modèle du composant stagger-testimonials : cartes en octogone posées
 * en pile décalée, la carte CENTRALE en vedette (fond noir plein,
 * texte blanc), les autres en papier blanc légèrement tournées ;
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
 * la formule d'origine (index − (L+1)/2) déséquilibre la pile
 * (3 cartes à gauche / 1 seule à droite à 5 cartes) ; elle est
 * corrigée en index − (L−1)/2 → positions -2/-1/0/+1/+2, la carte
 * vedette exactement au centre avec autant de cartes de chaque côté.
 *
 * TASK 110-bis — DENSITÉ MOBILE : la carte 290 px (< 640 px) gagne une
 * densité propre (padding p-5, citation text-sm, attribution text-xs,
 * avatar 48×40) pour loger les citations RÉDIGÉES COMPLÈTES sans
 * jamais chevaucher la ligne « — nom, niveau » ; ≥ 640 px : valeurs
 * d'origine inchangées (p-8, citation xl, attribution sm, avatar
 * 56×48). Les paliers Tailwind sm: coïncident exactement avec le
 * matchMedia 640 px qui bascule cardSize 365 → 290.
 *
 * ADAPTATION des tokens shadcn du composant d'origine vers le design
 * system du site (globals.css) : bg-primary → noir pur (l'accent rouge
 * reste réservé aux CTA), bg-card → blanc, border-border → #e5e5ea,
 * bg-muted/30 → scène gris très clair. ChevronLeft/ChevronRight de
 * lucide-react sont redessinés en SVG inline (aucune dépendance
 * ajoutée — le dépôt n'embarque pas lucide-react).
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

/** Carte interne : témoin + clé de rotation (régénérée à chaque déplacement
 *  pour que React rejoue la transition des cartes déplacées). */
type CardItem = TemoignageItem & { key: number };

const SQRT_5000 = Math.sqrt(5000);

/* TASK 111 (instruction propriétaire) : les cartes gardent leur
   forme d'octogone (chanfrein sur l'angle SUPÉRIEUR DROIT) mais avec
   des COINS LÉGÈREMENT ARRONDIS — les trois autres angles (supérieur
   gauche, inférieur gauche, inférieur droit) en border-radius, et les
   DEUX coins du segment supérieur droit (les extrémités du chanfrein)
   légèrement arrondis aussi. Généré en path() px (la taille de la
   carte est connue) : TL/BL/BR = arcs de rayon r1, chanfrein = deux
   quadratiques de rayon r2. */
function octogoneArrondi(size: number, cut = 50, r1 = 12, r2 = 8) {
  const D = Math.SQRT1_2 * r2; /* décalage 45° aux coins du chanfrein */
  const a = `A ${r1} ${r1} 0 0 1`; /* arc de quart de cercle */
  return [
    `M ${r1} 0`,
    `L ${size - cut - r2} 0`,
    `Q ${size - cut} 0 ${size - cut + D} ${D}`, /* 1er coin du segment */
    `L ${size - D} ${cut - D}`,
    `Q ${size} ${cut} ${size} ${cut + r2}`, /* 2e coin du segment */
    `L ${size} ${size - r1}`,
    `${a} ${size - r1} ${size}`,
    `L ${r1} ${size}`,
    `${a} 0 ${size - r1}`,
    `L 0 ${r1}`,
    `${a} ${r1} 0`,
    "Z",
  ].join(" ");
}

interface TestimonialCardProps {
  position: number;
  testimonial: TemoignageItem;
  handleMove: (steps: number) => void;
  cardSize: number;
}

const TestimonialCard: React.FC<TestimonialCardProps> = ({
  position,
  testimonial,
  handleMove,
  cardSize,
}) => {
  const isCenter = position === 0;

  return (
    <div
      onClick={() => handleMove(position)}
      className={cn(
        "absolute left-1/2 top-1/2 cursor-pointer border-2 p-5 sm:p-8 transition-all duration-500 ease-in-out motion-reduce:transition-none",
        isCenter
          ? "z-10 bg-primary text-primary-foreground border-primary"
          : "z-0 bg-card text-card-foreground border-border hover:border-primary/50",
      )}
      style={{
        width: cardSize,
        height: cardSize,
        /* TASK 111 : coins LÉGÈREMENT ARRONDIS — octogone au path()
           arrondi (TL/BL/BR en arcs r1, les deux coins du segment
           supérieur droit en quadratiques r2) ; borderRadius en
           repli si clip-path:path() manque. */
        borderRadius: 12,
        clipPath: `path("${octogoneArrondi(cardSize, 50, cardSize >= 640 ? 12 : 10, cardSize >= 640 ? 8 : 6)}")`,
        transform: `
          translate(-50%, -50%)
          translateX(${(cardSize / 1.5) * position}px)
          translateY(${isCenter ? -65 : position % 2 ? 15 : -15}px)
          rotate(${isCenter ? 0 : position % 2 ? 2.5 : -2.5}deg)
        `,
        boxShadow: isCenter
          ? "0px 8px 0px 4px var(--border)"
          : "0px 0px 0px 0px transparent",
      }}
    >
      {/* Détail d'origine : fin trait diagonal posé sur le chanfrein
          haut-droit de la carte. */}
      <span
        className="absolute block origin-top-right rotate-45 bg-border"
        style={{ right: -2, top: 48, width: SQRT_5000, height: 2 }}
      />
      {/* Portrait du témoin (avatar publié ou monogramme d'initiale) —
          TASK 111 : le placeholder de photo de profil a des COINS
          ARRONDIS (rounded-[8px]), avatar comme monogramme. */}
      {testimonial.avatar ? (
        <img
          src={testimonial.avatar}
          alt={testimonial.avatarAlt ?? testimonial.nom}
          width={48}
          height={56}
          /* TASK 110 : eager — les cartes latérales vivent hors
             viewport et sont amenées au centre au clic : leurs
             avatars doivent être prêts SANS pop-in (fichiers
             locaux légers, 3 seulement). */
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
      {/* TASK 111 (instruction propriétaire) : l'espace entre le texte
          du témoignage et la profession (nom, niveau) en dessous est
          RÉDUIT DE MOITIÉ — l'attribution vit désormais EN FLUX juste
          sous la citation (mt-4/mt-5) au lieu d'être épinglée au bas
          de la carte. */}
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
  const [cardSize, setCardSize] = useState(320);
  /* TASK 113 (instruction propriétaire : « les cartes de témoignage
     sont trop trop trop grosses — réduis un peu la taille des cartes ») :
     365 → 320 px desktop / 290 → 250 px mobile (−12/−14 %). La scène
     vit désormais DANS LE CONTENEUR du site (home-page) — les cartes
     respectent les marges gauche/droite du site et se CLIPENT au bord
     du conteneur (« le témoignage ne peut pas aller jusqu'au bord de
     l'écran… ça doit respecter le margin du site »), et la hauteur de
     scène suit la nouvelle taille des cartes : 420/480/560 px. */
  const [sceneH, setSceneH] = useState(560);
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

  useEffect(() => {
    const updateSize = () => {
      const desktop = window.matchMedia("(min-width: 768px)").matches;
      const wide = window.matchMedia("(min-width: 640px)").matches;
      /* TASK 113 : cartes réduites — 320 px (≥640) / 250 px (<640). */
      setCardSize(wide ? 320 : 250);
      /* TASK 113 : hauteurs de scène ajustées aux nouvelles cartes —
         560 px desktop / 480 px tablette / 420 px mobile. */
      setSceneH(desktop ? 560 : wide ? 480 : 420);
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  return (
    <div
      className="relative w-full overflow-hidden bg-muted/30"
      style={{ height: sceneH }}
    >
      {/* TASK 113 (instruction propriétaire : « ça doit respecter le
          margin du site… ça s'arrête au margin du site ») : la scène est
          rendue DANS le conteneur de la page (home-page) — ses bords
          suivent les marges du site, et overflow-hidden y CLIPPE les
          cartes latérales exactement au margin. */}
      {list.map((testimonial, index) => {
        /* TASK 110-ter : (L−1)/2 pour un nombre impair — pile
           symétrique (−2/−1/0/+1/+2 à 5 cartes), la carte vedette
           au centre exact de la scène. */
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
            cardSize={cardSize}
          />
        );
      })}
      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
        {/* TASK 111 (instruction propriétaire) : les deux boutons de
            navigation ont des COINS ARRONDIS (rounded-[12px]). */}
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
