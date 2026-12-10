"use client";

import React, { useEffect, useRef, useState } from "react";

/**
 * GALERIE CIRCULAIRE 3D — « CE QUI EST INCLUS » (TASK 109 —
 * instruction propriétaire : les cartes de la section sont présentées
 * comme le composant circular-gallery : un anneau de cartes en
 * perspective 3D).
 *
 * TASK 111 (instructions propriétaire) :
 *  - LA SECTION EST ÉPINGLÉE À L'ÉCRAN pendant le défilement : quand
 *    le visiteur arrive dans la section, elle se BLOQUE plein écran
 *    (sticky 100svh dans une enveloppe haute de 100svh + 0,4svh par
 *    carte) et le défilement traverse les cartes DE LA PREMIÈRE (01)
 *    À LA DERNIÈRE (10), de façon circulaire, AVANT que le scroll ne
 *    dépasse la section — sur TOUS les appareils (mobile, tablette,
 *    bureau). La rotation est STRICTEMENT pilotée par la position de
 *    défilement (déterministe et réversible) : plus d'auto-rotation, de
 *    glissement ni de clic (la légende « Fais défiler la page… » est
 *    supprimée — c'est le défilement même qui mène l'anneau).
 *  - CARTES EN EFFET TRANSPARENT avec des BORDS ARRONDIS
 *    (rounded-[14px], fond translucide, fine bordure).
 *  - CARTES PARFAITEMENT NETTES, JAMAIS FLOUES, même en défilement :
 *    l'ancien fondu d'opacité par angle (qui rendait les cartes
 *    latérales pâles/floues et illisibles) est SUPPRIMÉ — toutes les
 *    cartes restent à opacité PLEINE (1) tant qu'elles font face au
 *    visiteur ; seules les cartes de dos restent masquées
 *    (backface-visibility: hidden — cartes TYPOGRAPHIQUES, jamais
 *    renvoyées en miroir).
 *  - TAILLE DES CARTES LÉGÈREMENT RÉDUITE (instruction : « réduis
 *    légèrement la taille des cartes circulaires ») : 230×300 →
 *    205×272 px à partir de 640 px, 190×260 → 172×238 px en dessous.
 *
 * ADAPTATION au site (modèle d'origine 21st.dev, réécrit pour le
 * design system du projet) : Tailwind/tokens du site — numéro
 * font-display, badge BONUS — l'accent rouge reste réservé aux CTA.
 */

/* Géométrie responsive (TASK 111 : cartes légèrement réduites +
   rayon resserré en proportion) : desktop / mobile. */
const DESK = { cardW: 205, cardH: 272, radius: 395, persp: 1600 };
const MOB = { cardW: 172, cardH: 238, radius: 275, persp: 1200 };

export interface GalleryItem {
  num: string;
  titre: string;
  corps: string;
  bonus?: boolean;
}

function clamp(v: number, lo: number, hi: number) {
  return v < lo ? lo : v > hi ? hi : v;
}

type Geom = typeof DESK;

export function CircularGallery({
  items,
  rideRef,
}: {
  items: GalleryItem[];
  /** enveloppe du trajet (hauteur 100svh + extra) — l'avancement du
   *  défilement DANS cette enveloppe pilote la rotation 01 → 10. */
  rideRef: React.RefObject<HTMLDivElement | null>;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const rotation = useRef(0);
  const [geom, setGeom] = useState<Geom>(DESK);

  const n = items.length;
  const anglePer = n > 0 ? 360 / n : 360;

  const paint = React.useCallback(() => {
    const ring = ringRef.current;
    if (!ring) return;
    ring.style.transform = `rotateY(${rotation.current.toFixed(2)}deg)`;
  }, []);

  /* TASK 111 — ROTATION PILOTÉE PAR LE DÉFILEMENT dans l'enveloppe du
     trajet (le composant vit DANS une section épinglée sticky) :
     progression 0 → carte 01 en face ; progression 1 → carte 10 (la
     dernière) en face. La carte i est en face quand l'anneau vaut
     −i×anglePer : la rotation balaie donc −(n−1)×anglePer degrés,
     traversant les cartes UNE À UNE de façon circulaire. */
  useEffect(() => {
    const wrapper = rideRef.current;
    if (!wrapper) return;
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = wrapper.getBoundingClientRect();
        const vh = window.innerHeight;
        const extra = Math.max(wrapper.offsetHeight - vh, 1);
        const progress = clamp(-rect.top / extra, 0, 1);
        rotation.current = -progress * (n - 1) * anglePer;
        paint();
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [paint, rideRef, n, anglePer]);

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

  return (
    <div
      ref={stageRef}
      role="region"
      aria-label="Galerie des points inclus dans le programme"
      className="relative h-[300px] w-full select-none overflow-hidden sm:h-[440px]"
      style={{ perspective: `${geom.persp}px` }}
    >
      <div
        ref={ringRef}
        className="absolute inset-0 [transform-style:preserve-3d]"
      >
        {items.map((item, i) => (
          <div
            key={item.num}
            className="absolute left-1/2 top-1/2 [backface-visibility:hidden]"
            style={{
              width: geom.cardW,
              height: geom.cardH,
              marginLeft: -geom.cardW / 2,
              marginTop: -geom.cardH / 2,
              transform: `rotateY(${i * anglePer}deg) translateZ(${geom.radius}px)`,
            }}
          >
            {/* TASK 111 : carte en EFFET TRANSPARENT avec des BORDS
                ARRONDIS — et TOUJOURS PLEINEMENT OPAQUE (plus aucun
                fondu/flou : la lisibilité est garantie en défilement). */}
            <div className="flex h-full w-full flex-col rounded-[14px] border border-grey-line bg-white/55 p-5 shadow-[0_18px_50px_-22px_rgba(0,0,0,0.35)]">
              <div className="flex items-start justify-between gap-2">
                <span className="font-display text-[1.75rem] font-medium leading-none text-black/50">
                  {item.num}
                </span>
                {item.bonus ? (
                  <span className="mt-1 inline-flex items-center rounded-full border-[1.5px] border-red-button px-2 py-[3px] text-[0.625rem] font-bold uppercase tracking-[0.14em] text-red-button">
                    Bonus
                  </span>
                ) : null}
              </div>
              <h3 className="mt-4 font-display text-[1.0625rem] font-medium leading-[1.15] text-black">
                {item.titre}
              </h3>
              <p className="mt-2 text-[0.8125rem] leading-[1.5] text-grey-mid">
                {item.corps}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
