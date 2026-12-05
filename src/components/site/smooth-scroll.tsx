"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/**
 * DÉFILEMENT FLUIDE À ÉLAN (instruction propriétaire) : « quand on lance
 * un coup de scroll à l'écran et qu'on lâche, le site continue de
 * scroller seul… faut qu'on sente que le site est léger ».
 * Même mécanique que le site de référence (SteveMarketing — SmoothScroll) :
 * Lenis intercepte la molette et anime scrollTop avec une inertie douce —
 * relâcher la molette en pleine vitesse laisse la page continuer sur son
 * élan au lieu de s'arrêter net.
 *
 * - duration 1,15 s, easing exponentiel douce, smoothWheel SEUL (le
 *   tactile garde l'inertie native du navigateur, déjà excellente) ;
 * - coupé quand « prefers-reduced-motion » est actif (le défilement
 *   natif, instantané, est alors la bonne réponse) ;
 * - monté dans la coquille commune (page-shell) → actif sur TOUTES les
 *   pages, bienvenue comprise ;
 * - les rares scrolls programmatiques (logo, icône WhatsApp, ?section=)
 *   passent par window.scrollTo / scrollIntoView natifs : Lenis les
 *   détecte (onNativeScroll) et se synchronise au lieu de lutter ;
 * - html{scroll-behavior:smooth} a été RETIRÉ de globals.css : garder
 *   les deux animations simultanées ferait un défilement double.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return null;
}
