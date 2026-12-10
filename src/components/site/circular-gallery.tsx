"use client";

import React, { useEffect, useRef, useState } from "react";

/**
 * GALERIE CIRCULAIRE 3D — « CE QUI EST INCLUS » (TASK 109 —
 * instruction propriétaire : les cartes de la section sont présentées
 * comme le composant circular-gallery : un anneau de cartes en
 * perspective 3D qui TOURNE pendant le défilement de la page, avec une
 * rotation automatique à allure NORMALE quand on ne scrolle pas
 * (TASK 110 — instruction propriétaire : « fais une rotation rapide
 * mais pas trop… c'est-à-dire normale » : AUTO_SPEED 0.06 → 0.12
 * °/image ≈ 7,2 °/s, tour complet ≈ 50 s, une nouvelle carte en face
 * toutes les 5 s).
 *
 * ADAPTATION au site (modèle d'origine 21st.dev, réécrit pour le
 * design system du projet) :
 *  - les 10 cartes d'inclusion (source unique lib/inclusions.ts) sont
 *    posées sur un anneau — la carte de face regarde le visiteur,
 *    les latérales s'estompent avec l'angle (opacité d'origine
 *    max(0.3, 1 − angle/180)), celles de dos sont masquées
 *    (backface-visibility: hidden — cartes TYPOGRAPHIQUES, jamais
 *    renvoyées en miroir) ;
 *  - ROTATION pilotée par le SCROLL (delta du défilement, pas la
 *    position absolue de la page — la section vit au milieu d'une
 *    page de vente), par une AUTO-ROTATION à allure normale au repos, par un
 *    GLISSEMENT horizontal (souris/tactile) et par le CLIC sur une
 *    carte (elle vient en face) ;
 *  - peinture directe en requestAnimationFrame (aucun re-render
 *    React par image), rotation automatique coupée hors écran, hors
 *    onglet visible et en prefers-reduced-motion ;
 *  - Tailwind/tokens du site : cartes papier blanc, bordure #e5e5ea,
 *    numéro font-display, badge BONUS — l'accent rouge reste réservé
 *    aux CTA.
 */

/* Géométrie responsive : cartes + rayon + perspective (desktop /
   mobile — TASK 109-bis : carte mobile 190×260 pour loger le texte
   complet des descriptions les plus longues SANS débord du cadre). */
const DESK = { cardW: 230, cardH: 300, radius: 430, persp: 1600 };
const MOB = { cardW: 190, cardH: 260, radius: 300, persp: 1200 };

const AUTO_SPEED = 0.12; /* °/image au repos — TASK 110 : allure
                             normale (~7,2 °/s, tour complet ≈ 50 s,
                             carte en face toutes les 5 s) */
const SCROLL_FACTOR = 0.25; /* degrés par pixel de défilement */
const IDLE_MS = 1600; /* repos avant reprise de l'auto-rotation */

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

export function CircularGallery({ items }: { items: GalleryItem[] }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rotation = useRef(0);
  const idleUntil = useRef(0);
  const visible = useRef(true);
  const reduced = useRef(false);
  const [geom, setGeom] = useState<Geom>(DESK);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  /* Tween clic → carte de face : { from, to, t0, dur } (easeInOut). */
  const tween = useRef<{ from: number; to: number; t0: number; dur: number } | null>(
    null,
  );

  const n = items.length;
  const anglePer = n > 0 ? 360 / n : 360;

  const paint = React.useCallback(() => {
    const ring = ringRef.current;
    if (!ring) return;
    const rot = rotation.current;
    ring.style.transform = `rotateY(${rot.toFixed(2)}deg)`;
    for (let i = 0; i < itemRefs.current.length; i++) {
      const el = itemRefs.current[i];
      if (!el) continue;
      const rel = ((i * anglePer + rot) % 360 + 360) % 360;
      const norm = rel > 180 ? 360 - rel : rel;
      el.style.opacity = String(clamp(1 - norm / 180, 0.3, 1));
    }
  }, [anglePer]);

  /* Boucle rAF : tween de clic, auto-rotation au repos, peinture. */
  useEffect(() => {
    let raf = 0;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMq = () => {
      reduced.current = mq.matches;
    };
    onMq();
    mq.addEventListener("change", onMq);

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const tw = tween.current;
      if (tw) {
        const k = tw.dur > 0 ? clamp((t - tw.t0) / tw.dur, 0, 1) : 1;
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        rotation.current = tw.from + (tw.to - tw.from) * e;
        if (k >= 1) tween.current = null;
      } else if (
        !reduced.current &&
        visible.current &&
        !document.hidden &&
        performance.now() > idleUntil.current
      ) {
        rotation.current += AUTO_SPEED;
      }
      paint();
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener("change", onMq);
    };
  }, [paint]);

  /* Géométrie responsive (re-render — les tailles posées en style
     inline) + pause hors écran (IntersectionObserver). */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      setGeom(window.matchMedia("(min-width: 640px)").matches ? DESK : MOB);
      paint();
    };
    measure();
    window.addEventListener("resize", measure);
    const io = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting;
    });
    io.observe(stage);
    return () => {
      window.removeEventListener("resize", measure);
      io.disconnect();
    };
  }, [paint]);

  /* Rotation au SCROLL (delta du défilement — l'anneau tourne quand
     la page défile, comme le modèle d'origine, sans dépendre de la
     position absolue dans la page). */
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const dy = clamp(y - lastY, -48, 48);
      lastY = y;
      if (dy === 0) return;
      rotation.current += dy * SCROLL_FACTOR;
      idleUntil.current = performance.now() + IDLE_MS;
      paint();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [paint]);

  /* Glissement horizontal (souris/tactile) : pan-y conservé pour que
     le défilement vertical de la page reste disponible au doigt. */
  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, moved: false };
    idleUntil.current = performance.now() + IDLE_MS;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        /* ignoré */
      }
    }
    if (d.moved) {
      rotation.current += dx * 0.25;
      d.x = e.clientX;
      tween.current = null;
      paint();
    }
  };
  const onPointerUp = () => {
    drag.current = null;
    idleUntil.current = performance.now() + IDLE_MS;
  };

  /* Clic (sans glissement) : la carte vient en face. */
  const bringToFront = (i: number) => {
    if (drag.current?.moved) return; /* le glissement n'est pas un clic */
    const target = -i * anglePer;
    const delta = (((target - rotation.current) % 360) + 540) % 360 - 180;
    tween.current = {
      from: rotation.current,
      to: rotation.current + delta,
      t0: performance.now(),
      dur: 620,
    };
    idleUntil.current = performance.now() + IDLE_MS;
  };

  return (
    <div
      ref={stageRef}
      role="region"
      aria-label="Galerie tournante des points inclus dans le programme"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className="relative h-[360px] w-full select-none overflow-hidden [touch-action:pan-y] sm:h-[480px]"
      style={{ perspective: `${geom.persp}px` }}
    >
      <div
        ref={ringRef}
        className="absolute inset-0 [transform-style:preserve-3d]"
      >
        {items.map((item, i) => (
          <div
            key={item.num}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            onClick={() => bringToFront(i)}
            className="absolute left-1/2 top-1/2 cursor-pointer [backface-visibility:hidden]"
            style={{
              width: geom.cardW,
              height: geom.cardH,
              marginLeft: -geom.cardW / 2,
              marginTop: -geom.cardH / 2,
              transform: `rotateY(${i * anglePer}deg) translateZ(${geom.radius}px)`,
              transition: "opacity 0.3s linear",
            }}
          >
            <div className="flex h-full w-full flex-col border border-grey-line bg-white p-5 shadow-[0_18px_50px_-18px_rgba(0,0,0,0.25)]">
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
