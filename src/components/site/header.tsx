"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CTA_LABELS, OFFRE } from "@/lib/site";
import { Container } from "./layout-primitives";

/**
 * HEADER (TASK 109 — instruction propriétaire) : BANDE ROUGE fixée en
 * haut de page, traversée par le même balayage lumineux que les CTA
 * (.band-shine).
 *
 * TEXTE (dicté) : « 10 places seulement • Cohorte très limité » — le
 * texte dupliqué « 70 000 FCFA / Première cohorte — 70 000 FCFA »
 * disparaît : plus aucun prix dans la bande (une seule paire
 * annonce + complément, jamais deux fragments concaténés).
 *
 * BOUTON « Réserver ma place » (instructions propriétaire) : visible
 * UNIQUEMENT sur DESKTOP (≥ 768 px) et JAMAIS sur la page
 * /inscription (les écrans verticaux vivent avec la barre CTA sticky
 * mobile de la page, et la page d'inscription ne porte plus aucun CTA
 * de bandite). Déjà sur /inscription : remontée douce en haut de page.
 * NB : PAS de data-wa-cta — la barre CTA sticky mobile ne doit jamais
 * se cacher derrière le bouton de la bande (règle Task 91).
 */
export function Header() {
  const pathname = usePathname();
  /* TASK 109 : jamais de bouton sur la page d'inscription. */
  const showButton = pathname !== "/inscription";

  return (
    <header
      role="note"
      aria-label="10 places seulement — cohorte très limitée"
      className="band-shine fixed inset-x-0 top-0 z-50 border-b border-black/20 bg-red-button text-white"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-10 focus:rounded-[8px] focus:bg-white focus:px-3 focus:py-1.5 focus:text-sm focus:font-semibold focus:text-black"
      >
        Aller au contenu
      </a>
      <Container className="px-3 md:px-6">
        <div className="flex h-12 items-center justify-center gap-2.5 md:h-14 md:gap-4">
          {/* Texte d'annonce : « 10 places seulement • Cohorte très
              limité » — statique, une seule ligne, jamais coupé
              (complément visible ≥ 480 px, comme l'ancien prix). */}
          <p className="flex min-w-0 items-center whitespace-nowrap text-[0.6875rem] font-bold uppercase tracking-[0.1em] md:text-xs md:tracking-[0.14em]">
            <span className="tabular-nums">{OFFRE.places} places seulement</span>
            <span
              aria-hidden="true"
              className="mx-2 hidden h-1 w-1 shrink-0 rounded-full bg-white/80 min-[480px]:inline-block md:mx-2.5"
            />
            <span className="hidden min-[480px]:inline">
              {/* TASK 109 (instruction propriétaire) : texte dicté
                  « Cohorte très limité » — remplace le prix (l'ancien
                  couple « prix court / Première cohorte — prix »
                  produisait un texte dupliqué sur la bande). */}
              Cohorte très limité
            </span>
          </p>
          {/* Bouton « Réserver ma place » → page d'inscription —
              UNIQUEMENT desktop (hidden md:inline-flex), JAMAIS sur
              /inscription. */}
          {showButton ? (
            <Link
              href="/inscription"
              onClick={(e) => {
                if (window.location.pathname === "/inscription") {
                  e.preventDefault();
                  window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
                }
              }}
              className="hidden h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-[8px] bg-white px-3.5 text-[0.8125rem] font-bold text-black transition-transform duration-[180ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:translate-y-0 md:inline-flex md:h-9 md:px-5 md:text-sm"
            >
              {CTA_LABELS.reserverPlace}
            </Link>
          ) : null}
        </div>
      </Container>
    </header>
  );
}
