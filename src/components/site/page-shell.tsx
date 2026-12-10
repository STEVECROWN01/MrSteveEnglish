"use client";

import type { ReactNode } from "react";
import { Header } from "./header";
import { Footer } from "./footer";
import { SmoothScroll } from "./smooth-scroll";
import { ScrollTopButton } from "./scroll-top-button";
import { usePageEffects, useSectionScroll } from "@/lib/router";

/**
 * Coquille commune des pages (Task 48 — routage par chemins réels) :
 * chaque route (app/<route>/page.tsx) rend la même structure que l'ancienne
 * SPA — header fixe + contenu + footer collé en bas de viewport.
 *
 * La page BIENVENUE (tunnel post-paiement, instruction propriétaire
 * Task 28) reste FOCALISÉE : ni header ni footer — un seul parcours,
 * compréhension → WhatsApp.
 *
 * Effets conservés de l'ancienne page unique : remontée en haut au
 * rechargement (scrollRestoration manual), focus a11y sur le contenu
 * après navigation, défilement vers les sections ?section= de l'accueil
 * (Méthode, FAQ). La transition « page-enter » (fondu + montée 240 ms)
 * se rejoue à chaque montage de page — identique à l'ancien comportement
 * à changement de hash.
 */
export function PageShell({
  children,
  /** Page focalisée (bienvenue) : ni header ni footer. */
  focused = false,
  /** TASK 112 : true → la carte « Le coût de l'inaction » ouvre le
   * footer (page /inscription). */
  carteInaction = false,
}: {
  children: ReactNode;
  focused?: boolean;
  carteInaction?: boolean;
}) {
  useSectionScroll();
  usePageEffects();

  if (focused) {
    return (
      <div className="app-shell flex min-h-screen flex-col overflow-x-clip bg-white">
        {/* Task 92 : défilement fluide à élan (Lenis) — actif sur TOUTES
            les pages, tunnel bienvenue compris. */}
        <SmoothScroll />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 focus:outline-none"
        >
          <div className="page-enter">{children}</div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell flex min-h-screen flex-col overflow-x-clip bg-white">
      {/* Task 92 : défilement fluide à élan (Lenis) — actif sur TOUTES
          les pages. */}
      <SmoothScroll />
      <Header />
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 focus:outline-none"
      >
        {/* Transition entre pages : fondu + montée 240ms (langage motion DA §13) */}
        <div className="page-enter">{children}</div>
      </main>
      {/* TASK 109 : bouton « remonte en haut » — flèche fixée en bas à
          droite, visible dès qu'on a défilé, TOUTES tailles d'écran
          (la barre CTA sticky mobile reste prioritaire en bas). */}
      <ScrollTopButton />
      {/* TASK 107 : le footer est un bloc unique — plus de carte
          « coût de l'inaction » en tête (elle vit sur l'accueil, dans
          la section CTA finale) — le prop hideCarte disparaît.
          TASK 112 (instruction propriétaire) : la carte revient en
          tête de footer sur la SEULE page /inscription (prop
          carteInaction, posée par la page). */}
      <Footer carteInaction={carteInaction} />
    </div>
  );
}
