"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
/* TASK 117 — PERFORMANCE : les doubles pages passent par
 * ResponsiveImage (variantes pré-générées + chargement différé) —
 * voir le commentaire au composant Sheet ci-dessous. */
import { ResponsiveImage } from "./responsive-image";

/**
 * TASK 113 — SECTION « POURQUOI ÇA NE MARCHAIT PAS AVANT » :
 * instruction propriétaire : « On avait bien le design des cartes,
 * très bien. Comme le design du journal… Je t'avais dit de simplement
 * supprimer l'arrière-fond bleu qui est derrière, ainsi que le titre
 * journal, etc., et de maintenir le style des cartes, le design des
 * cartes… Ramène ça à son état et fais-le comme je t'ai dit. La taille
 * des cartes actuellement c'est trop trop large. »
 *
 * → RESTAURATION DU DESIGN DU JOURNAL (Task 109) SANS SES HABITS DE
 *   SCÈNE : les doubles pages crème #efebe3 avec pliage 3D, la photo
 *   qui court sur toute la double page et les TROIS NOTES PAPIER
 *   (eyebrow sans-serif, titre manuscrit Fraunces italique, texte
 *   long) REViennent à l'identique — mais SANS le fond bleu nuit de
 *   la scène (racine TRANSPARENTE sur la section blanche du site) et
 *   SANS le bloc de titre « Journal des méthodes essayées / 8 pages ».
 *   La taille est celle du journal d'origine (jusqu'à 980 px — déjà
 *   3-4× la surface des anciennes petites cartes ; l'instruction
 *   Task 111 « trop trop large » visait les cartes pleine largeur qui
 *   avaient remplacé ce design).
 *
 * Sous les cartes : les DEUX BOUTONS DE NAVIGATION + la numérotation
 * « 1 / 4 » (conformément à l'instruction Task 111 conservée) ;
 * lecture automatique 3,6 s jusqu'au premier toucher (comportement
 * d'origine du journal restauré).
 *
 * Interactions d'origine conservées : glissement horizontal, clic sur
 * un bord, molette horizontale (trackpads), flèches clavier, écran
 * tactile. Perf : peinture par requestAnimationFrame (aucun re-render
 * par image), dimensions mesurées une fois par resize (ResizeObserver).
 *
 * TASK 114 (instruction propriétaire) — DEUX RETOURS SUR CETTE SECTION :
 *  1. « les textes qui sont affichés sous forme de papier déchiré sur
 *     les cartes, je ne veux pas… je veux qu'ils soient affichés sur
 *     ces cartes comme ils l'étaient avant » → les NOTES PAPIER sont
 *     SUPPRIMÉES : eyebrow, titre et texte sont affichés DIRECTEMENT
 *     SUR LA CARTE (couche .jrn-overlay : voile dégradé noir sur le bas
 *     de l'image, texte blanc), la présentation d'origine des quatre
 *     cartes d'avant le journal (Task 111). Les doubles pages, le
 *     pliage 3D, la photo pleine page, les boutons et le compteur sont
 *     conservés.
 *  2. « augmente la taille du groupe des quatre… Augmente la taille de
 *     moitié » → +50 % partout où l'écran le permet : part de largeur
 *     54 % → 81 % ( téléphone : 84 % → 96 %), plafond 980 → 1470 px,
 *     hauteur d'écran disponible 66svh/620px → 99svh/930px. La hauteur
 *     de la scène suit désormais la double page (plus de hauteur
 *     imposée à la racine) : le journal reste ENTIER à l'écran.
 *
 * TASK 116 (instruction propriétaire) — SUR TÉLÉPHONE, LES DOUBLES PAGES
 *   SONT LÉGÈREMENT PLUS PETITES : « je veux que tu réduises légèrement
 *   la taille des cartes. Légèrement, juste pour qu'on puisse voir de
 *   part et d'autre qu'il y a d'autres cartes derrière la carte
 *   présentée. Juste légèrement sur les appareils mobiles. » La part de
 *   largeur de la double page ouverte passe de 96 % à 88 % de la scène
 *   sur téléphone : la double page ouverte laisse voir une bande
 *   d'environ 15 px des pages empilées derrière elle, de chaque côté.
 *   Sur grand écran (81 %) et sur tablette, rien ne change.
 */

/* — Taille (TASK 114 : × 1,5) — */
/* Part de largeur de la double page dans la scène : 81 % sur grand
 * écran (54 % × 1,5), 88 % sur téléphone (TASK 116 : 96 % avant, borné
 * par la largeur du conteneur du site — la double page ouverte laisse
 * voir les pages empilées derrière elle, de part et d'autre). */
const SPREAD_SHARE = 0.81;
const SPREAD_SHARE_NARROW = 0.88;
/* Plafond de largeur de la double page : 980 px × 1,5. */
const SPREAD_MAX_W = 1470;
/* Hauteur d'écran que le journal peut occuper : min(66svh, 620 px) ×
 * 1,5 → min(99svh, 930 px). */
const STAGE_MAX_H = 930;
const STAGE_MAX_SVH = 0.99;
/* TASK 114 : borne exacte du « +50 % » — la double page ne dépasse
   JAMAIS 1,5 fois sa largeur d'avant, recalculée avec la règle d'origine
   (54 % de la largeur de la scène, 84 % sur téléphone ; 90 % d'une scène
   haute de min(66svh, 620 px) hors barre et marge ; 980 px au plus).
   Sans cette borne, un grand écran autorisait ×1,6. */
const PREV_SHARE = 0.54;
const PREV_SHARE_NARROW = 0.84;
const PREV_MAX_W = 980;
const PREV_STAGE_MAX_H = 620;
const PREV_STAGE_SVH = 0.66;
const GROWTH = 1.5;

/* — Pose (portée du journal d'origine) — */
const OPEN = 5; /* léger V du dos du livre ouvert, degrés */
const SIDE = 80; /* amplitude d'une page empilée sur le côté */
const FOLD = 174; /* une page qui se replie sur sa voisine */

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

/** Format d'une double page : 5:4 sur les grandes scènes, plus haute
 *  sur un téléphone portrait (format des cartes d'origine, Task 111). */
function spreadAspect(stageW: number, stageH: number): number {
  return stageW < 640 && stageH > stageW ? 0.84 : 1.25;
}

/** Largeur d'une double page pour la scène (TASK 114 : × 1,5) — la
 *  double page occupe 81 % de la largeur (88 % sur téléphone, TASK 116),
 *  dans la limite de la hauteur d'écran disponible (90 % de la scène,
 *  comme à l'origine) et de 1470 px. */
function spreadWidth(stageW: number, stageH: number): number {
  if (stageW <= 0 || stageH <= 0) return 0;
  const narrow = stageW < 640;
  return Math.round(
    Math.min(
      stageW * (narrow ? SPREAD_SHARE_NARROW : SPREAD_SHARE),
      stageH * 0.9 * spreadAspect(stageW, stageH),
      SPREAD_MAX_W,
    ),
  );
}

/** Pose de la double page p (0 = ouverte au centre). */
function poseFor(p: number, w: number) {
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
function settle(pos: number, velocity: number, n: number): number {
  return clamp(
    Math.round(pos + clamp(velocity * 0.18, -1.5, 1.5)),
    0,
    Math.max(0, n - 1),
  );
}

function durationFor(steps: number): number {
  return steps <= 0 ? 0 : Math.round(560 * Math.sqrt(Math.min(steps, 12)));
}

function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOut(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/* — Données d'une double page — */
export interface MethodeSpread {
  id?: string;
  image: string;
  alt: string;
  eyebrow: string;
  titre: string;
  texte: string;
}

export interface MethodesJournalProps {
  spreads: MethodeSpread[];
  initialIndex?: number;
  /** ms entre deux tours automatiques ; false coupe. S'arrête au
   *  premier toucher. */
  autoPlay?: number | false;
  onIndexChange?: (index: number) => void;
  className?: string;
}

/* TASK 114 (instruction propriétaire) : les textes sont affichés SUR LA
   CARTE, comme avant le design « papier déchiré » — plus aucune note
   papier. La couche .jrn-overlay couvre toute la double page (chaque
   page en montre sa moitié, exactement comme la photo) : voile dégradé
   noir + eyebrow, titre et texte en blanc (présentation d'origine des
   quatre cartes, Task 111). Le texte occupe le bas de la double page
   sur toute sa largeur (max. 42rem), comme sur les cartes d'origine ;
   la page de droite en porte une copie masquée aux lecteurs d'écran
   (le texte lisible vit dans la page de gauche). */
function Sheet({ spread, side }: { spread: MethodeSpread; side: "l" | "r" }) {
  return (
    <div className="jrn-sheet">
      {/* TASK 117 — PERFORMANCE : variantes pré-générées
          (480/768/1080/1728) + chargement DIFFÉRÉ — le téléphone ne
          télécharge plus les quatre originales 1448 px (~700 Ko au
          total) mais la largeur utile (~30-50 Ko l'unité), et rien ne
          charge tant que le journal n'approche pas du viewport.
          TASK 125 (instruction propriétaire) : « sizes » suit la place
          réelle de la photo (pleine page, format 5:4 ou 4:3) — l'ancienne
          valeur (94 vw sur téléphone) sous-estimait les doubles pages en
          hauteur et faisait agrandir l'image. */}
      <ResponsiveImage
        className="jrn-bg"
        src={spread.image}
        alt=""
        fill
        sizes="(min-width: 1280px) 920px, (min-width: 768px) 83vw, (min-width: 640px) 132vw, 126vw"
        draggable={false}
      />
      <div className="jrn-overlay" aria-hidden={side === "r" ? true : undefined}>
        <div className="jrn-overlay-texte">
          <p className="t-eyebrow text-white/80">{spread.eyebrow}</p>
          <h3 className="t-h3 mt-2 text-white">{spread.titre}</h3>
          <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-white/90">
            {spread.texte}
          </p>
        </div>
      </div>
    </div>
  );
}

/* TASK 113 : SANS le bloc de titre « Journal des méthodes essayées »
 * (jrn-head supprimé) et SANS fond bleu nuit — la racine porte la
 * variante .jrn-plain (transparente, texte sombre sur la section
 * blanche du site). Le reste du design du journal (pages, pliage,
 * boutons + compteur) est restauré à l'identique.
 * TASK 114 : plus de prop `height` — la hauteur de la scène suit la
 * double page (effet de dimensions ci-dessous). */
export default function MethodesJournal({
  spreads,
  initialIndex = 0,
  autoPlay = 3600,
  onIndexChange,
  className,
}: MethodesJournalProps) {
  const n = spreads.length;
  const start = clamp(Math.round(initialIndex), 0, Math.max(0, n - 1));
  const [index, setIndex] = React.useState(start);
  const [dragging, setDragging] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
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
   * cachées — la boucle de peinture ne mesure jamais.
   * TASK 114 (× 1,5) : la mesure part de la LARGEUR de la racine et de
   * la hauteur d'écran disponible [min(99svh, 930 px) − barre de
   * navigation − marge de scène] ; la scène reçoit ensuite exactement
   * la hauteur de la double page (90 % de la scène, comme à l'origine).
   * La racine n'a plus de hauteur imposée : le journal grandit de 50 %
   * et reste entier à l'écran. */
  useEffect(() => {
    const stage = stageRef.current;
    const root = rootRef.current;
    const bar = barRef.current;
    if (!stage || !root || !bar) return;
    const measure = () => {
      const sw = root.clientWidth;
      const stageMargin = parseFloat(getComputedStyle(stage).marginTop) || 0;
      const sh = Math.max(
        Math.min(window.innerHeight * STAGE_MAX_SVH, STAGE_MAX_H) -
          bar.offsetHeight -
          stageMargin,
        200,
      );
      const narrow = sw < 640;
      /* Largeur d'AVANT (règle d'origine) × 1,5 : plafond de l'agrandissement. */
      const prevSh = Math.max(
        Math.min(window.innerHeight * PREV_STAGE_SVH, PREV_STAGE_MAX_H) -
          bar.offsetHeight -
          stageMargin,
        0,
      );
      const cap =
        GROWTH *
        Math.min(
          sw * (narrow ? PREV_SHARE_NARROW : PREV_SHARE),
          prevSh * 0.9 * spreadAspect(sw, sh),
          PREV_MAX_W,
        );
      const w = Math.round(Math.min(spreadWidth(sw, sh), cap));
      if (!w) return;
      const h = Math.round(w / spreadAspect(sw, sh));
      width.current = w;
      root.style.setProperty("--jrn-w", w + "px");
      root.style.setProperty("--jrn-h", h + "px");
      const stageH = Math.round(h / 0.9);
      if (stage.style.height !== stageH + "px") {
        stage.style.height = stageH + "px";
      }
      paint();
    };
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    window.addEventListener("resize", measure);
    measure();
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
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
     et dans un onglet caché (comportement d'origine restauré). */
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

  return (
    <div
      ref={rootRef}
      className={"jrn-root jrn-plain" + (className ? " " + className : "")}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Les méthodes essayées avant ce programme"
      onKeyDown={onKeyDown}
    >
      {/* TASK 113 : PAS de bloc de titre (jrn-head supprimé —
          instruction : « supprime le titre journal etc. »), PAS de
          fond bleu nuit ni de sol projeté (jrn-floor supprimé —
          instruction : « supprime l'arrière-fond bleu qui est
          derrière »). Ne restent que LA SCÈNE et la BARRE de
          navigation — le design des cartes restauré. */}
      <div
        ref={stageRef}
        className="jrn-stage"
        data-drag={dragging ? "" : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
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
                    <Sheet spread={s} side={side} />
                    <div className="jrn-gutter" />
                    <div className="jrn-shade" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Les DEUX BOUTONS DE NAVIGATION + la numérotation « 1 / 4 »
          (instruction Task 111 conservée, design d'origine du journal). */}
      <div ref={barRef} className="jrn-bar">
        <button
          type="button"
          className="jrn-btn"
          aria-label="Méthode précédente"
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
          aria-label="Méthode suivante"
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
