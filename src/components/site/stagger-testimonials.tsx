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
 * CONTENU — uniquement de VRAIS témoignages documentés du site, entre
 * guillemets français « » (instruction propriétaire) : les cas-type
 * provisoires ont été SUPPRIMÉS. 4 cartes : Sarah, David, Michael
 * (avatars réels publiés) et le professionnel ~40 ans (monogramme).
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
        "absolute left-1/2 top-1/2 cursor-pointer border-2 p-8 transition-all duration-500 ease-in-out motion-reduce:transition-none",
        isCenter
          ? "z-10 bg-primary text-primary-foreground border-primary"
          : "z-0 bg-card text-card-foreground border-border hover:border-primary/50",
      )}
      style={{
        width: cardSize,
        height: cardSize,
        clipPath: `polygon(50px 0%, calc(100% - 50px) 0%, 100% 50px, 100% 100%, calc(100% - 50px) 100%, 50px 100%, 0 100%, 0 0)`,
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
      {/* Portrait du témoin (avatar publié ou monogramme d'initiale) */}
      {testimonial.avatar ? (
        <img
          src={testimonial.avatar}
          alt={testimonial.avatarAlt ?? testimonial.nom}
          width={48}
          height={56}
          loading="lazy"
          decoding="async"
          className="mb-4 h-14 w-12 bg-muted object-cover object-top"
          style={{ boxShadow: "3px 3px 0px var(--background)" }}
        />
      ) : (
        <span
          aria-hidden="true"
          className="mb-4 flex h-14 w-12 items-center justify-center bg-primary font-display text-[1.375rem] font-medium text-primary-foreground"
          style={{ boxShadow: "3px 3px 0px var(--background)" }}
        >
          {testimonial.initiale}
        </span>
      )}
      <h3
        className={cn(
          "text-base font-medium sm:text-xl",
          isCenter ? "text-primary-foreground" : "text-foreground",
        )}
      >
        {testimonial.quote}
      </h3>
      <p
        className={cn(
          "absolute bottom-8 left-8 right-8 mt-2 text-sm italic",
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
  const [cardSize, setCardSize] = useState(365);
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
      const { matches } = window.matchMedia("(min-width: 640px)");
      setCardSize(matches ? 365 : 290);
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  return (
    <div
      className="relative w-full overflow-hidden bg-muted/30"
      style={{ height: 600 }}
    >
      {list.map((testimonial, index) => {
        const position =
          list.length % 2
            ? index - (list.length + 1) / 2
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
        <button
          onClick={() => handleMove(-1)}
          className={cn(
            "flex h-14 w-14 items-center justify-center text-2xl transition-colors",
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
            "flex h-14 w-14 items-center justify-center text-2xl transition-colors",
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
