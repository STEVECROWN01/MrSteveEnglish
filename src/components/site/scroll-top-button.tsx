"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * BOUTON « REMONTE EN HAUT » (TASK 109 — instruction propriétaire) :
 * flèche fixée en BAS À DROITE de l'écran, visible dès qu'on a
 * défilé (au-delà de ~500 px) — cliquer remonte la page en haut en
 * douceur. Présent sur la landing (pre-launch) particulièrement, sur
 * l'accueil et l'inscription, et PAREIL SUR DESKTOP (toutes les
 * tailles d'écran).
 *
 * Position : au-dessus de la barre CTA sticky mobile (88 px) sur les
 * écrans verticaux, coin bas-droit au bureau ; quand le FOOTER entre à
 * l'écran, le bouton GLISSE AU-DESSUS du footer (le coin bas-droit
 * appartient alors au CTA « Réserver ma place » du footer — aucun
 * chevauchement, le bouton reste cliquable en bas de page).
 * prefers-reduced-motion : remontée instantanée, glissement coupé.
 */
export function ScrollTopButton() {
  const [shown, setShown] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);

  useEffect(() => {
    /* Visible dès qu'on a défilé (au-delà de ~500 px) ; le footer ne
       masque pas le bouton — il le décale au-dessus de lui. */
    const onScroll = () => setShown(window.scrollY > 500);

    const io = new IntersectionObserver(
      ([e]) => {
        setFooterVisible(e.isIntersecting);
      },
      { rootMargin: "0px 0px 160px 0px" },
    );
    const footer = document.querySelector("footer");
    if (footer) io.observe(footer);

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  const scrollTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, left: 0, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={scrollTop}
      aria-label="Revenir en haut de la page"
      className={cn(
        "fixed right-5 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-grey-line bg-white text-black shadow-[0_10px_30px_rgba(0,0,0,0.25)] transition-[opacity,transform,bottom] duration-300 motion-reduce:transition-none",
        "bottom-[88px] md:bottom-6",
        footerVisible && "md:bottom-[150px]",
        shown
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-3 opacity-0",
        "hover:-translate-y-0.5 hover:bg-black hover:text-white active:translate-y-0",
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path d="M12 19V5" />
        <path d="m5 12 7-7 7 7" />
      </svg>
    </button>
  );
}
