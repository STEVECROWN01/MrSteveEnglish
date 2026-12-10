"use client";

import React, { useRef, useState } from "react";
import { ResponsiveImage } from "./responsive-image";
import { Eyebrow } from "./layout-primitives";

/**
 * TASK 111 — SECTION « POURQUOI ÇA NE MARCHAIT PAS AVANT » :
 * instruction propriétaire : « On n'a pas besoin du titre "Journal des
 * méthodes essayées" avec la mention huit pages… On n'a pas besoin
 * d'un plan pour ça. On veut juste simplement les quatre [cartes]
 * animées, après le sous-titre de la section. Et en bas de ces
 * quatre, les deux boutons de navigation avec la numérotation.
 * Augmente la taille de trois ou quatre [fois] parce que c'est trop
 * petit. Et le texte sur les images doit rester EXACTEMENT comme il
 * était affiché sur les quatre avant. »
 *
 * → LES QUATRE CARTES SEULES, ÉNORMES (une carte à la fois, toute la
 *   largeur du conteneur ≈ 3-4× la surface d'une page de l'ancien
 *   journal) ; le style du TEXTE EN OVERLAY est REPREIS À L'IDENTIQUE
 *   de la présentation d'origine des quatre cartes (avant le journal
 *   Task 109) : voile dégradé noir (from-black/95 via-black/65
 *   to-black/10), figcaption en bas de carte, Eyebrow blanc/80,
 *   titre t-h3 blanc, corps 0.9375rem blanc/90, ombre portée du
 *   texte, coins 12 px, img-zoom au survol.
 *
 * SOUS LES QUATRE : les DEUX BOUTONS DE NAVIGATION + la numérotation
 * « 01 / 04 » (comme l'ancien journal : bouton précédent, compteur,
 * bouton suivant) — boutons carrés arrondis à bordure, chevrons SVG.
 *
 * Interactions : boutons ‹ ›, glissement horizontal (souris/tactile,
 * le défilement vertical reste libre — touch-action: pan-y), flèches
 * clavier ← →, Début/Fin. Aucune lecture automatique (c'est le
 * visiteur qui mène). Transitions : glissement 600 ms
 * cubic-bezier(0.22,1,0.36,1) + respect de prefers-reduced-motion.
 */

export type MethodeCard = {
  /** image de fond (chemin sous /public) */
  image: string;
  alt: string;
  eyebrow: string;
  titre: string;
  texte: string;
};

const SWIPE_MIN = 40; /* px de glissement horizontal avant de changer de carte */

export function MethodesCarousel({
  cards,
  className,
}: {
  cards: MethodeCard[];
  className?: string;
}) {
  const n = cards.length;
  const [index, setIndex] = useState(0);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);

  const go = (i: number) => setIndex(((i % n) + n) % n);

  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.moved) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) >= SWIPE_MIN) {
      d.moved = true;
      go(index + (dx < 0 ? 1 : -1));
    }
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      go(index + 1);
      e.preventDefault();
    } else if (e.key === "ArrowLeft") {
      go(index - 1);
      e.preventDefault();
    } else if (e.key === "Home") {
      go(0);
      e.preventDefault();
    } else if (e.key === "End") {
      go(n - 1);
      e.preventDefault();
    }
  };

  return (
    <div
      className={className}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Les méthodes essayées avant ce programme"
      onKeyDown={onKeyDown}
    >
      {/* Piste des quatre cartes — une carte à la fois, glissée en
          continu ; la carte visible fait TOUTE la largeur du conteneur
          (≈ 3-4× la surface d'une page de l'ancien journal —
          instruction : « augmente la taille de trois ou quatre fois »). */}
      <div
        className="overflow-hidden rounded-[12px] [touch-action:pan-y]"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div
          className="flex w-full transition-transform duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {cards.map((carte) => (
            <figure
              key={carte.eyebrow}
              /* Carte ÉNORMÉE (Task 111) : min-h 26rem mobile /
                 34rem desktop — l'ancienne grille 2×2 portait
                 21/23/24rem par carte, l'ancien journal ~une demi
                 page. Le style du texte overlay est l'IDENTIQUE de la
                 présentation d'origine. */
              className="group relative flex min-h-[26rem] w-full shrink-0 flex-col justify-end overflow-hidden rounded-[12px] lg:min-h-[34rem]"
              aria-hidden={cards[index] !== carte}
            >
              <ResponsiveImage
                src={carte.image}
                alt={carte.alt}
                fill
                sizes="(max-width: 1279px) 92vw, 1152px"
                className="img-zoom object-cover"
              />
              {/* Voile dégradé — EXACTEMENT celui d'origine des
                  quatre cartes (lisibilité du texte sur l'image). */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/65 to-black/10"
              />
              {/* Texte overlay — style d'origine repris à
                  l'identique : Eyebrow blanc/80, t-h3 blanc mt-2,
                  corps 0.9375rem blanc/90 mt-2.5, ombre portée ;
                  sur la carte pleine largeur le bloc garde une
                  longueur de ligne lisible (max-w-[42rem]). */}
              <figcaption className="relative p-6 [text-shadow:0_1px_12px_rgba(0,0,0,0.5)] md:p-7 lg:p-10">
                <div className="max-w-[42rem]">
                  <Eyebrow className="text-white/80">{carte.eyebrow}</Eyebrow>
                  <h3 className="t-h3 mt-2 text-white">{carte.titre}</h3>
                  <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-white/90">
                    {carte.texte}
                  </p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* EN BAS DES QUATRE (instruction) : les deux boutons de
          navigation + la numérotation — boutons carrés à bordure,
          chevrons SVG, compteur « 01 / 04 » tabulaire. */}
      <div className="mt-6 flex items-center justify-center gap-4 lg:mt-8">
        <button
          type="button"
          onClick={() => go(index - 1)}
          aria-label="Méthode précédente"
          className="flex h-12 w-12 items-center justify-center rounded-[12px] border-2 border-grey-line bg-white text-black transition-colors duration-200 hover:border-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-button/60 focus-visible:ring-offset-2"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6"
            aria-hidden="true"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <p
          aria-live="polite"
          className="min-w-[4.5rem] text-center text-sm font-semibold tabular-nums tracking-[0.08em] text-black"
        >
          {String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
        </p>
        <button
          type="button"
          onClick={() => go(index + 1)}
          aria-label="Méthode suivante"
          className="flex h-12 w-12 items-center justify-center rounded-[12px] border-2 border-grey-line bg-white text-black transition-colors duration-200 hover:border-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-button/60 focus-visible:ring-offset-2"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6"
            aria-hidden="true"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {cards[index]
          ? cards[index].eyebrow + ", carte " + (index + 1) + " sur " + n
          : ""}
      </p>
    </div>
  );
}
