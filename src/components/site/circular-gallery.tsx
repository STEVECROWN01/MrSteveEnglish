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
 *    le scroll ne dépasse la section — sur TOUS les appareils (mobile,
 *    tablette, bureau). La rotation est STRICTEMENT pilotée par la
 *    position de défilement (déterministe et réversible).
 *  - CARTES EN EFFET TRANSPARENT avec des BORDS ARRONDIS
 *    (rounded-[14px], fond translucide, fine bordure).
 *  - CARTES PARFAITEMENT NETTES, JAMAIS FLOUES, même en défilement :
 *    toutes les cartes restent à opacité PLEINE (1) tant qu'elles font
 *    face au visiteur ; seules les cartes de dos restent masquées
 *    (backface-visibility: hidden — cartes TYPOGRAPHIQUES, jamais
 *    renvoyées en miroir).
 *  - TAILLE DES CARTES LÉGÈREMENT RÉDUITE : 205×272 px à partir de
 *    640 px, 172×238 px en dessous.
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
 *     sur une carte latérale fait défiler la page JUSQU'À la position
 *     du trajet où cette carte est en face : l'anneau tourne (il est
 *     piloté par le défilement) et l'amène devant.
 *
 * TASK 115 (instruction propriétaire) — « réduis la taille du badge
 *   étoile "Bonus" pour que ça ne déborde pas de la carte » : l'étoile
 *   est plus petite (60 px sur desktop, 54 px sur mobile, au lieu de
 *   84 / 68 px) et posée ENTIÈREMENT dans la carte, près de l'angle
 *   supérieur droit (à 6 px des bords de la carte) : à droite du numéro
 *   et AU-DESSUS du titre (qui commence à 64 px du haut de la carte).
 *   Elle ne dépasse plus de la carte sur aucun écran.
 *
 * ADAPTATION au site (modèle d'origine 21st.dev, réécrit pour le
 * design system du projet) : Tailwind/tokens du site — numéro
 * font-display, badge BONUS.
 */

/* Géométrie responsive (TASK 111 : cartes légèrement réduites +
   rayon resserré en proportion) : desktop / mobile. `star` : côté de
   l'étoile « Bonus » (TASK 114), en px. TASK 115 : 60 px sur desktop et
   54 px sur mobile — l'étoile tient ENTIÈREMENT dans la carte, dans la
   bande du numéro (son encre s'arrête à 60 px du haut de la carte sur
   desktop, 55 px sur mobile ; le titre ne commence qu'à 64 px). */
const DESK = { cardW: 205, cardH: 272, radius: 395, persp: 1600, star: 60 };
const MOB = { cardW: 172, cardH: 238, radius: 275, persp: 1200, star: 54 };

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
    y: 51,
    textAnchor: "middle" as const,
    /* TASK 115 : étoile plus petite → lettres un peu plus grandes
       (15 unités au lieu de 12,6) pour rester lisibles. Le mot garde
       à peu près sa largeur d'avant (50 au lieu de 47) : à cette
       hauteur de capitales, il reste entièrement dans le cœur rouge
       de l'étoile, à plus de 5 unités de son contour. */
    textLength: 50,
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
  /** enveloppe du trajet (hauteur 100svh + extra) — l'avancement du
   *  défilement DANS cette enveloppe pilote la rotation 01 → 10. */
  rideRef: React.RefObject<HTMLDivElement | null>;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const rotation = useRef(0);
  const [geom, setGeom] = useState<Geom>(DESK);
  /* TASK 113 : index de la CARTE DE DEVANT (face au visiteur) — tiré de
   *  la rotation pilotée par le défilement ; SEUL le changement de
   *  valeur déclenche un re-render (React ignore les setState identiques),
   *  donc le re-render ne coûte qu'un changement de carte. */
  const [front, setFront] = useState(0);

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
        /* TASK 113 : carte de devant = la plus proche de l'angle zéro
           (rotation −i×anglePer met la carte i en face). */
        setFront(
          clamp(Math.round(-rotation.current / anglePer), 0, n - 1),
        );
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

  /* TASK 114 (instruction propriétaire) : « lorsqu'on clique sur une
     carte qui n'est pas devant, la carte doit venir devant. Le cercle
     doit défiler pour que cette carte s'affiche en avant. » L'anneau
     est piloté par la position de défilement dans l'enveloppe du
     trajet : amener la carte i devant revient à faire défiler la page
     jusqu'au point du trajet où l'avancement vaut i / (n−1) — la carte
     i y est exactement en face (rotation −i×anglePer). L'anneau
     TOURNE donc bien jusqu'à elle. Défilement natif doux (même appel
     que les liens de remontée du header / footer), instantané quand
     « prefers-reduced-motion » est actif. */
  const bringToFront = (i: number) => {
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
