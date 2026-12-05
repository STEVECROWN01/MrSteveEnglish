"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useScrolled } from "@/lib/motion";
import { usePathRoute, useSectionParam, type RouteId } from "@/lib/router";
import { Container } from "./layout-primitives";

/**
 * Navigation (instruction propriétaire) : fixe. AU SOMMET de la page la
 * barre est SANS FOND — elle prend pour arrière-plan le haut de la page
 * (l'image sombre du hero sur l'accueil, le noir de la page Inscription ;
 * texte noir au-dessus des pages claires). Dès le scroll (ou menu ouvert),
 * elle devient noir pur #000000 + bordure white/10 (esthétique Task 13).
 * Logo « Mr. Steve English » à gauche, liens à droite + CTA rouge
 * « Découvrir le programme » vers la page Programme. Mobile : logo +
 * bouton menu (hamburger) — panneau déroulant noir.
 *
 * Task 48 (SEO, vraies pages) : les liens sont de vrais CHEMINS
 * (/a-propos, /programme…) rendus par <Link> Next.js — navigation douce
 * + préchargement automatique de la page cible. Les sections Méthode et
 * FAQ vivent toujours sur l'accueil, via /?section=methode et
 * /?section=faq (scroll={false} : le défilement vers la section est géré
 * par useSectionScroll, sans rebond par le haut de page).
 */

const NAV_LINKS: {
  id: RouteId | "methode-section" | "faq-section";
  label: string;
  href: string;
  section?: boolean;
}[] = [
  { id: "methode-section", label: "Méthode", href: "/?section=methode", section: true },
  { id: "a-propos", label: "À propos", href: "/a-propos" },
  { id: "resultats", label: "Résultats", href: "/resultats" },
  { id: "programme", label: "Programme", href: "/programme" },
  { id: "faq-section", label: "FAQ", href: "/?section=faq", section: true },
  { id: "inscription", label: "Inscription", href: "/inscription" },
];

/** Liens du menu mobile — Accueil inclus. */
const MOBILE_LINKS: {
  id: RouteId | "methode-section" | "faq-section";
  label: string;
  href: string;
  section?: boolean;
}[] = [
  { id: "accueil", label: "Accueil", href: "/" },
  ...NAV_LINKS,
];

export function Header() {
  const route = usePathRoute();
  const section = useSectionParam();
  const scrolled = useScrolled(8);
  const [menuOpen, setMenuOpen] = useState(false);

  // Pages dont le haut est sombre (hero image / fond noir) : texte blanc
  // quand la barre flotte sans fond. Les autres pages ont un haut clair :
  // texte noir, toujours lisible sans fond.
  // Task 27 : « a-propos » (hero noir) et « programme » (hero noir)
  // rejoignent l'accueil et la page Inscription.
  const topIsDark =
    route === "accueil" ||
    route === "inscription" ||
    route === "a-propos" ||
    route === "programme";

  // Au sommet de la page, la barre est transparente (instruction
  // propriétaire) SAUF menu mobile ouvert (le panneau a besoin du fond).
  const floating = !scrolled && !menuOpen;

  // Texte blanc : barre solide (noire) OU sommet sombre. Texte noir :
  // barre flottante au-dessus d'une page claire.
  const light = !floating || topIsDark;

  // Le lien « Méthode » est actif quand on visualise sa section sur l'accueil
  const methodeActive = route === "accueil" && section === "methode";

  // Le lien « FAQ » est actif sur la section Questions fréquentes de
  // l'accueil
  const faqActive = route === "accueil" && section === "faq";

  // Ferme le menu mobile à la touche Escape (accessibilité)
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-[240ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]",
        floating
          ? "border-b border-transparent bg-transparent"
          : "border-b border-white/10 bg-[#000000]",
      )}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-10 focus:rounded-[8px] focus:px-4 focus:py-2 focus:bg-white focus:text-black"
      >
        Aller au contenu
      </a>
      <Container>
        <div className="flex h-16 items-center justify-between gap-3 lg:h-[72px]">
          {/* Logo texte (gauche) — blanc sur sommet sombre / barre noire,
              noir sur sommet clair */}
          <Link
            href="/"
            onClick={(e) => {
              /* Instruction propriétaire : le logo ramène TOUJOURS en haut
                 de l'accueil. Depuis une autre page ou une section
                 (?section=…), la navigation déclenche déjà la remontée
                 (usePageEffects / useSectionScroll). Mais si on est déjà
                 sur l'accueil SANS section, AUCUN changement d'URL ne se
                 déclenche → remontée manuelle douce. */
              const onHomeSansSection =
                window.location.pathname === "/" &&
                !new URLSearchParams(window.location.search).get("section");
              if (onHomeSansSection) {
                e.preventDefault();
                window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
              }
            }}
            className={cn(
              "font-display text-[1.25rem] leading-none font-medium tracking-tight transition-colors duration-[240ms] lg:text-[1.375rem]",
              light ? "text-white" : "text-black",
            )}
            aria-label="Mr. Steve English — retour à l'accueil"
          >
            Mr. Steve English
          </Link>

          {/* Liens desktop — toutes les pages (instruction propriétaire) */}
          <nav aria-label="Navigation principale" className="hidden md:block">
            <ul className="flex items-center gap-0.5 lg:gap-1">
              {NAV_LINKS.map((link) => {
                const active =
                  route === link.id ||
                  (link.id === "methode-section" && methodeActive) ||
                  (link.id === "faq-section" && faqActive);
                return (
                  <li key={link.id}>
                    <Link
                      href={link.href}
                      scroll={link.section ? false : undefined}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-[44px] items-center rounded-[8px] px-2.5 text-[0.9375rem] font-medium transition-colors duration-[240ms] lg:px-3",
                        light
                          ? active
                            ? "text-white"
                            : "text-white/70 hover:text-white"
                          : active
                            ? "text-black"
                            : "text-grey-mid hover:text-black",
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Droite : CTA programme + bouton menu (mobile) */}
          <div className="flex items-center gap-2 lg:gap-4">
            <Link
              href="/programme"
              className="btn btn-primary t-btn min-h-[44px] px-4 py-[11px] text-[0.9375rem] lg:px-5 lg:text-[1.125rem]"
            >
              Découvrir le programme
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu de navigation"}
              className={cn(
                "flex h-[44px] w-[44px] items-center justify-center rounded-[8px] transition-colors md:hidden",
                light
                  ? "text-white hover:bg-white/15"
                  : "text-black hover:bg-grey-soft",
              )}
            >
              {menuOpen ? (
                /* Croix de fermeture */
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
                  <path
                    d="M5 5 C 8.5 8.5, 13.5 13.5, 17 17 M17 5 C 13.5 8.5, 8.5 13.5, 5 17"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                /* Hamburger */
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
                  <path
                    d="M4 7.5 C 8 7.3, 14 7.3, 18 7.5 M4 15 C 8 14.8, 14 14.8, 18 15"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>
      </Container>

      {/* Panneau de navigation mobile — noir pur (l'ouverture rend la
          barre solide, donc le panneau s'enchaîne sans couture) */}
      <div
        id="mobile-nav"
        hidden={!menuOpen}
        className="border-t border-white/10 bg-[#000000] md:hidden"
      >
        <Container className="py-4">
          <nav aria-label="Navigation mobile">
            <ul className="flex flex-col">
              {MOBILE_LINKS.map((link) => {
                const active =
                  route === link.id ||
                  (link.id === "methode-section" && methodeActive) ||
                  (link.id === "faq-section" && faqActive);
                return (
                  <li key={link.id}>
                    <Link
                      href={link.href}
                      scroll={link.section ? false : undefined}
                      onClick={() => {
                        setMenuOpen(false);
                        /* Même règle que le logo : « Accueil » remonte en
                           haut de page si on y est déjà (aucune navigation
                           ne se déclencherait dans ce cas). */
                        if (link.href === "/") {
                          const onHomeSansSection =
                            window.location.pathname === "/" &&
                            !new URLSearchParams(window.location.search).get("section");
                          if (onHomeSansSection) {
                            window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
                          }
                        }
                      }}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-[48px] items-center rounded-[8px] px-3 text-[1rem] font-medium transition-colors",
                        active
                          ? "bg-white/10 text-white"
                          : "text-white/70 hover:bg-white/10 hover:text-white",
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </Container>
      </div>
    </header>
  );
}
