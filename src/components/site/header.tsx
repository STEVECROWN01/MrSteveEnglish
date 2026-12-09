"use client";

import Link from "next/link";
import { CTA_LABELS, OFFRE } from "@/lib/site";
import { Container } from "./layout-primitives";

/**
 * HEADER (TASK 107 — instruction propriétaire) : l'ancienne barre de
 * navigation (nom + liens + CTA) est REMPLACÉE par une BANDE ROUGE
 * fixée en haut de page, traversée par le MÊME balayage lumineux que
 * les CTA (classe .band-shine de globals.css — mèche étroite adaptée
 * à la pleine largeur, déjà éprouvée sur la bande d'annonce du
 * pre-launch).
 *
 * Contenu (dicté) : « 10 places seulement » + point de séparation +
 * texte court (prix de lancement) + espace + bouton « Réserver ma
 * place » vers la page d'inscription. Le site devient une PAGE DE
 * VENTE unique : plus de menu de navigation (pages À propos /
 * Résultats / Programme supprimées du projet — footer réduit au
 * strict minimum).
 *
 * Hauteur fixe : 48 px mobile / 56 px ≥ 768 px (même recette que la
 * bande du pre-launch — h-9/h-11 était trop court pour loger le
 * bouton) ; le texte est STATIQUE, en une seule ligne, jamais coupé
 * (truncate + libellés raccourcis sous 640 px). Le bouton est blanc
 * plein (contraste maximal sur le rouge — le rouge reste réservé aux
 * CTA de la page) : 36 px de haut, survol discret.
 */
export function Header() {
  return (
    <header
      role="note"
      aria-label="10 places seulement — réserve ta place"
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
          {/* Texte d'annonce : « 10 places seulement • texte court » —
              statique, une seule ligne, jamais coupé (libellé prix
              raccourci sous 640 px, « Première cohorte — » apparaît à
              partir de sm). */}
          {/* Échelle responsive (QA VLM 390 : le prix coupé le bouton —
              sous 480 px la bande ne porte QUE « 10 places seulement » +
              le bouton ; le prix apparaît ≥ 480, « Première cohorte — »
              ≥ 640 : le contenu ne déborde JAMAIS, quelle que soit la
              largeur — même contrainte que la bande du pre-launch). */}
          <p className="flex min-w-0 items-center whitespace-nowrap text-[0.6875rem] font-bold uppercase tracking-[0.1em] md:text-xs md:tracking-[0.14em]">
            <span className="tabular-nums">{OFFRE.places} places seulement</span>
            <span
              aria-hidden="true"
              className="mx-2 hidden h-1 w-1 shrink-0 rounded-full bg-white/80 md:mx-2.5 min-[480px]:inline-block"
            />
            {/* Prix court : visible uniquement entre 480 et 640 —
                sous 480 la bande ne porte que l'annonce + le bouton
                (aucun débordement), ≥ 640 la formule complète prend le
                relais. */}
            <span className="hidden tabular-nums min-[480px]:inline max-sm:hidden">
              {OFFRE.prix} {OFFRE.devise}
            </span>
            <span className="hidden tabular-nums sm:inline">
              Première cohorte — {OFFRE.prix} {OFFRE.devise}
            </span>
          </p>
          {/* Bouton « Réserver ma place » → page d'inscription. Déjà
              sur /inscription : la navigation serait un no-op →
              remontée douce en haut de page (même règle que
              l'ancien logo). NB : PAS de data-wa-cta — la barre CTA
              sticky mobile ne doit jamais se cacher derrière le
              bouton de la bande (règle Task 91). */}
          <Link
            href="/inscription"
            onClick={(e) => {
              if (window.location.pathname === "/inscription") {
                e.preventDefault();
                window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
              }
            }}
            className="flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-[8px] bg-white px-3.5 text-[0.8125rem] font-bold text-black transition-transform duration-[180ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:translate-y-0 md:h-9 md:px-5 md:text-sm"
          >
            {CTA_LABELS.reserverPlace}
          </Link>
        </div>
      </Container>
    </header>
  );
}
