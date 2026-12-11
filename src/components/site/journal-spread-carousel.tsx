"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
/* TASK 117 — PERFORMANCE : les doubles pages passent par
 * ResponsiveImage (variantes pré-générées + chargement différé) —
 * voir le commentaire au composant Sheet ci-dessous. */
import { ResponsiveImage } from "./responsive-image";

/**
 * JOURNAL 3D À DOUBLE PAGES — « POURQUOI ÇA NE MARCHAIT PAS AVANT »
 * (TASK 109 — instruction propriétaire : les cartes de la section sont
 * présentées comme le composant journal-spread-carousel : un cahieRT
 * ouvert dont les doubles pages SE PLIENT en 3D quand on les tourne —
 * glissement horizontal, clic sur un bord, flèches, lecture
 * automatique jusqu'au premier toucher).
 *
 * ADAPTATION au site (modèle d'origine 21st.dev, réécrit pour le
 * design system du projet — maths de pose portées telles quelles) :
 *  - 4 DOUBLES PAGES = les 4 anciennes méthodes (applications, cours
 *    traditionnels, grammaire seule, méthode vivante) : la photo de la
 *    carte court sur TOUTE la double page (pliage au dos du livre),
 *    et trois notes papier posées dessus (eyebrow + titre + texte) ;
 *  - polices : notes en Fraunces ITALIQUE (serif manuscrit du site —
 *    la police manuscrite embarquée du modèle d'origine n'est pas
 *    redistribuable ici, l'italique serif garde le geste écrit) ;
 *  - palette du modèle conservée DANS le journal (scène bleu nuit
 *    #2d3149, pages crème #efebe3, notes #f6f1e6 — un artefact posé
 *    sur la section blanche du site) ;
 *  - interactions du modèle : drag + clic + molette horizontale +
 *    clavier + lecture auto 3,6 s (coupée au premier toucher, hors
 *    écran, onglet caché, prefers-reduced-motion) ; boutons du bas :
 *    page précédente / suivante + indicateur « 1 / 4 » (les quatre
 *    boutons d'action du modèle — more/share/delete/add — sont des
 *    décorations de démo, non portées).
 *  - perf : peinture directe par requestAnimationFrame (aucun
 *    re-render par image), dimensions mesurées une fois par resize
 *    (ResizeObserver), jamais dans la boucle.
 */

/* — Pose (portée du modèle d'origine) — */
const OPEN = 5; /* léger V du dos du livre ouvert, degrés */
const SIDE = 80; /* amplitude d'une page empilée sur le côté */
const FOLD = 174; /* une page qui se replie sur sa voisine */

export function clamp(v: number, lo: number, hi: number) {
  return v < lo ? lo : v > hi ? hi : v;
}

/** Format d'une double page : 5:4 sur les grandes scènes, plus haute
 *  sur un téléphone portrait. */
export function spreadAspect(stageW: number, stageH: number): number {
  return stageW < 640 && stageH > stageW ? 0.86 : 1.25;
}

/** Largeur d'une double page pour la scène (garde la place des piles latérales). */
export function spreadWidth(stageW: number, stageH: number): number {
  if (stageW <= 0 || stageH <= 0) return 0;
  const narrow = stageW < 640;
  return Math.round(
    Math.min(
      stageW * (narrow ? 0.84 : 0.54),
      stageH * 0.9 * spreadAspect(stageW, stageH),
      980,
    ),
  );
}

/** Pose de la double page p (0 = ouverte au centre). */
export function poseFor(p: number, w: number) {
  const d = Math.abs(p);
  const a = d < 1 ? d : 1;
  const s = p < 0 ? -1 : 1;
  const out = d > 1 ? d - 1 : 0;
  const x = s * (a * (w * 0.5 + w * 0.03) + out * w * 0.055);
  const z = -(a * w * 0.42 + out * w * 0.06);
  /* Les pages se replient (le pliage s'installe en a²) pour que la
     double page qui part et celle qui arrive se chevauchent en
     milieu de tour. */
  const fold = a * a;
  const left = p > 0 ? OPEN + (FOLD - OPEN) * fold : OPEN + (SIDE - OPEN) * a;
  const right = p < 0 ? -(OPEN + (FOLD - OPEN) * fold) : -(OPEN + (SIDE - OPEN) * a);
  const shade = (deg: number) => clamp((Math.abs(deg) - OPEN) / 95, 0, 0.62);
  return {
    x,
    z,
    left,
    right,
    shadeLeft: shade(left),
    shadeRight: shade(right),
    opacity: clamp(7.2 - d, 0, 1),
    hidden: d > 7.2,
  };
}

/** Où le glissement se pose : la double page la plus proche, poussée
 *  par la vitesse du geste. */
export function settle(pos: number, velocity: number, n: number): number {
  return clamp(
    Math.round(pos + clamp(velocity * 0.18, -1.5, 1.5)),
    0,
    Math.max(0, n - 1),
  );
}

export function durationFor(steps: number): number {
  return steps <= 0 ? 0 : Math.round(560 * Math.sqrt(Math.min(steps, 12)));
}

export function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function easeOut(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/* — Données d'une double page — */
export interface JournalNote {
  x: number;
  y: number;
  w: number;
  title?: string;
  body?: string;
  rotate?: number;
  size?: "sm" | "md";
}

export interface JournalSpread {
  id?: string;
  image: string;
  alt: string;
  eyebrow: string;
  titre: string;
  texte: string;
  notes?: JournalNote[];
}

export interface JournalSpreadCarouselProps {
  spreads: JournalSpread[];
  title?: string;
  /** Ligne sous le titre (défaut : nombre de pages). */
  meta?: string;
  height?: string;
  initialIndex?: number;
  /** ms entre deux tours automatiques ; false coupe. S'arrête au
   *  premier toucher. */
  autoPlay?: number | false;
  onIndexChange?: (index: number) => void;
  className?: string;
}

function Sheet({ spread }: { spread: JournalSpread }) {
  return (
    <div className="jrn-sheet">
      {/* TASK 117 — PERFORMANCE : variantes pré-générées
          (480/768/1080/1728) + chargement DIFFÉRÉ — le téléphone ne
          télécharge plus les quatre originales 1448 px (~700 Ko au
          total) mais la largeur utile (~30-50 Ko l'unité), et rien ne
          charge tant que le carrousel n'approche pas du viewport. */}
      <ResponsiveImage
        className="jrn-bg"
        src={spread.image}
        alt=""
        fill
        sizes="(min-width: 1280px) 920px, (min-width: 768px) 90vw, 94vw"
        draggable={false}
      />
      {spread.notes?.map((t, k) => (
        <div
          key={k}
          className="jrn-note"
          data-style="card"
          data-size={t.size ?? "md"}
          style={{
            left: t.x + "%",
            top: t.y + "%",
            width: t.w + "%",
            transform: "rotate(" + (t.rotate ?? 0) + "deg)",
          }}
        >
          {t.title ? <b>{t.title}</b> : null}
          {t.body ? <span>{t.body}</span> : null}
        </div>
      ))}
    </div>
  );
}

export default function JournalSpreadCarousel({
  spreads,
  title = "Journal",
  meta,
  height = "min(66svh, 620px)",
  initialIndex = 0,
  autoPlay = 3600,
  onIndexChange,
  className,
}: JournalSpreadCarouselProps) {
  const n = spreads.length;
  const start = clamp(Math.round(initialIndex), 0, Math.max(0, n - 1));
  const [index, setIndex] = React.useState(start);
  const [dragging, setDragging] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const items = useRef([] as (HTMLDivElement | null)[]);
  const pages = useRef([] as (HTMLDivElement | null)[]);
  const width = useRef(0);
  const pos = useRef(start);
  const target = useRef(start);
  const tween = useRef<
    null | { from: number; to: number; t0: number; dur: number; ease: (t: number) => number }
  >(null);
  const raf = useRef(0);
  const drag = useRef<null | {
    id: number;
    x: number;
    from: number;
    lastX: number;
    lastT: number;
    v: number;
    moved: boolean;
  }>(null);
  const touched = useRef(false);
  const reducedRef = useRef(false);
  const onIndexRef = useRef(onIndexChange);
  /* Dernière valeur du callback SANS écriture pendant le rendu
     (règle react-hooks/refs) — la copie vit dans un effet. */
  useEffect(() => {
    onIndexRef.current = onIndexChange;
  }, [onIndexChange]);

  const paint = useCallback(() => {
    const w = width.current;
    if (!w) return;
    for (let i = 0; i < items.current.length; i++) {
      const el = items.current[i];
      if (!el) continue;
      const q = poseFor(i - pos.current, w);
      if (q.hidden) {
        el.style.visibility = "hidden";
        continue;
      }
      el.style.visibility = "visible";
      el.style.opacity = String(q.opacity);
      el.style.transform =
        "translate3d(" + q.x.toFixed(2) + "px,0," + q.z.toFixed(2) + "px)";
      const l = pages.current[i * 2];
      const r = pages.current[i * 2 + 1];
      if (l) {
        l.style.transform = "rotateY(" + q.left.toFixed(2) + "deg)";
        l.style.setProperty("--jrn-s", q.shadeLeft.toFixed(3));
      }
      if (r) {
        r.style.transform = "rotateY(" + q.right.toFixed(2) + "deg)";
        r.style.setProperty("--jrn-s", q.shadeRight.toFixed(3));
      }
    }
  }, []);

  const frameRef = useRef<(t: number) => void>(() => {});

  const kick = useCallback(() => {
    if (!raf.current)
      raf.current = requestAnimationFrame((t) => frameRef.current(t));
  }, []);

  /* Boucle rAF — déclarée DANS l'effet (closure locale, pas
     d'auto-référence) : tween de tour + peinture ; la boucle
     s'arrête quand le tween est terminé, repart au prochain go(). */
  useEffect(() => {
    const frame = (t: number) => {
      raf.current = 0;
      const tw = tween.current;
      if (tw) {
        const k = tw.dur > 0 ? clamp((t - tw.t0) / tw.dur, 0, 1) : 1;
        pos.current = tw.from + (tw.to - tw.from) * tw.ease(k);
        if (k >= 1) tween.current = null;
      }
      paint();
      if (tween.current) raf.current = requestAnimationFrame(frame);
    };
    frameRef.current = frame;
    return () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [paint]);

  const go = useCallback(
    (to: number, ease = easeInOut) => {
      const next = clamp(to, 0, Math.max(0, n - 1));
      if (next !== target.current) {
        target.current = next;
        setIndex(next);
        onIndexRef.current?.(next);
      }
      const dur = reducedRef.current ? 0 : durationFor(Math.abs(next - pos.current));
      tween.current = { from: pos.current, to: next, t0: performance.now(), dur, ease };
      kick();
    },
    [n, kick],
  );

  /* Reduced motion : détection + suivi. */
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => {
      reducedRef.current = mq.matches;
    };
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  /* Dimensions : mesurées une fois par resize (ResizeObserver) et
     cachées — la boucle de peinture ne mesure jamais. */
  useEffect(() => {
    const stage = stageRef.current;
    const root = rootRef.current;
    if (!stage || !root) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width: sw, height: sh } = entry.contentRect;
      const w = spreadWidth(sw, sh);
      width.current = w;
      root.style.setProperty("--jrn-w", w + "px");
      root.style.setProperty("--jrn-h", Math.round(w / spreadAspect(sw, sh)) + "px");
      paint();
    });
    ro.observe(stage);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [paint]);

  useEffect(() => {
    if (pos.current > n - 1) {
      /* Correction d'index APRÈS le rendu (rAF — jamais de setState
         synchrone dans le corps de l'effet, règle react-hooks). */
      const id = requestAnimationFrame(() => go(n - 1));
      return () => cancelAnimationFrame(id);
    }
    paint();
  }, [n, go, paint]);

  /* Lecture automatique jusqu'au premier toucher ; pause hors écran
     et dans un onglet caché. */
  useEffect(() => {
    const root = rootRef.current;
    if (!autoPlay || reducedRef.current || n < 2 || !root) return;
    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(root);
    const id = window.setInterval(() => {
      if (touched.current || !visible || document.hidden || drag.current) return;
      go(target.current >= n - 1 ? 0 : target.current + 1);
    }, autoPlay);
    return () => {
      window.clearInterval(id);
      io.disconnect();
    };
  }, [autoPlay, n, go]);

  const stop = () => {
    touched.current = true;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || n < 1) return;
    stop();
    tween.current = null;
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      from: pos.current,
      lastX: e.clientX,
      lastT: e.timeStamp,
      v: 0,
      moved: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const w = width.current;
    if (!d || d.id !== e.pointerId || !w) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      setDragging(true);
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        /* ignoré */
      }
    }
    if (!d.moved) return;
    const dt = Math.max(1, e.timeStamp - d.lastT);
    d.v =
      d.v * 0.6 +
      (-(e.clientX - d.lastX) / (w * 0.42) / (dt / 1000)) * 0.4;
    d.lastX = e.clientX;
    d.lastT = e.timeStamp;
    pos.current = clamp(d.from - dx / (w * 0.42), -0.3, n - 0.7);
    kick();
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (d.moved) {
      go(settle(pos.current, d.v, n), easeOut);
      return;
    }
    /* Simple clic : côté gauche de la scène → double page précédente,
       sinon la plus proche du clic devient la double page ouverte. */
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    if (e.clientX - rect.left < rect.width * 0.22) {
      go(target.current - 1);
      return;
    }
    if (rect.right - e.clientX < rect.width * 0.22) {
      go(target.current + 1);
      return;
    }
    const hit = (e.target as HTMLElement).closest("[data-i]");
    const i = hit ? Number(hit.getAttribute("data-i")) : target.current;
    go(i);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = {
      ArrowRight: 1,
      ArrowDown: 1,
      PageDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
      PageUp: -1,
    };
    if (e.target !== e.currentTarget) return;
    if (e.key in map) go(target.current + map[e.key]);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(n - 1);
    else return;
    e.preventDefault();
    stop();
  };

  /* Molette horizontale (trackpads) : tourne les pages ; la molette
     verticale continue de défiler la page. */
  const wheel = useRef({ acc: 0, at: 0 });
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      const w = wheel.current;
      w.acc += e.deltaX;
      if (Math.abs(w.acc) < 40 || e.timeStamp - w.at < 320) return;
      touched.current = true;
      w.at = e.timeStamp;
      go(target.current + (w.acc > 0 ? 1 : -1));
      w.acc = 0;
    };
    stage.addEventListener("wheel", onWheel, { passive: true });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [go]);

  const pagesLabel = meta ?? n * 2 + " pages";

  return (
    <div
      ref={rootRef}
      className={"jrn-root" + (className ? " " + className : "")}
      style={{ height }}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={title}
      onKeyDown={onKeyDown}
    >
      <div className="jrn-head">
        <h2 className="jrn-title">{title}</h2>
        <p className="jrn-meta">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
            <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
          </svg>
          {pagesLabel}
        </p>
      </div>

      <div
        ref={stageRef}
        className="jrn-stage"
        data-drag={dragging ? "" : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="jrn-floor" aria-hidden="true" />
        <div className="jrn-view">
          <div className="jrn-scene">
            {spreads.map((s, i) => (
              <div
                key={s.id ?? i}
                ref={(el) => {
                  items.current[i] = el;
                }}
                className="jrn-item"
                data-i={i}
                role="group"
                aria-roledescription="double page"
                aria-label={s.eyebrow + ", " + (i + 1) + " sur " + n}
                aria-hidden={i !== index}
              >
                {s.alt ? <span className="jrn-sr">{s.alt}</span> : null}
                {(["l", "r"] as const).map((side, k) => (
                  <div
                    key={side}
                    ref={(el) => {
                      pages.current[i * 2 + k] = el;
                    }}
                    className="jrn-page"
                    data-side={side}
                  >
                    <Sheet spread={s} />
                    <div className="jrn-gutter" />
                    <div className="jrn-shade" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="jrn-bar">
        <button
          type="button"
          className="jrn-btn"
          aria-label="Double page précédente"
          onClick={() => {
            stop();
            go(target.current - 1);
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <p className="jrn-count" aria-live="polite">
          {index + 1} / {n}
        </p>
        <button
          type="button"
          className="jrn-btn"
          aria-label="Double page suivante"
          onClick={() => {
            stop();
            go(target.current + 1);
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>

      <p className="jrn-sr" aria-live="polite">
        {spreads[index]
          ? spreads[index].eyebrow + ", " + (index + 1) + " sur " + n
          : ""}
      </p>
    </div>
  );
}
