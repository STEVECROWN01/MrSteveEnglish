"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CTA_LABELS, OFFRE } from "@/lib/site";
import { CtaArrow } from "./buttons";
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
 * TASK 111 (instructions propriétaire) : (a) le texte complet
 * « 10 places seulement • Cohorte très limité » est visible sur
 * TOUS LES ÉCRANS — mobile et tablette inclus (le complément
 * « Cohorte très limité » n’est plus masqué sous 480 px ; la casse
 * et le crantage sont resserrés sous 400 px pour tenir dans 320 px) ;
 * (b) le texte est EN GRAS (font-bold, maintenu) ; (c) la hauteur
 * de la bande est réduite : espaces intérieurs haut et bas réduits
 * de moitié — h-12 (48 px) → h-8 (32 px) mobile, md:h-14 (56 px) →
 * md:h-10 (40 px) ; le bouton desktop suit (h-8).
 *
 * BOUTON « S'inscrire » (TASK 113 — renommé de « Réserver ma place ») :
 * visible UNIQUEMENT sur DESKTOP (≥ 768 px) et JAMAIS sur la page
 * /inscription (les écrans verticaux vivent avec la barre CTA sticky
 * mobile de la page, et la page d'inscription ne porte plus aucun CTA
 * de bandite). Déjà sur /inscription : remontée douce en haut de page.
 * TASK 113 (« tous les CTA doivent avoir des effets de balayage
 * lumineux ») : le bouton blanc porte .btn-sweep — mêche lumineuse
 * rouge discrète traversante (clé btn-shine-loop).
 * TASK 114 (instruction propriétaire) : le bouton porte l'icône
 * « flèche oblique ascendante » (CtaArrow) après son libellé, animée
 * au survol comme tous les CTA du site.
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
        {/* TASK 111 : hauteur réduite de moitié — h-8 (32 px) mobile /
            md:h-10 (40 px) desktop (anciens h-12/h-14) : espaces
            intérieurs haut et bas divisés par deux. */}
        <div className="flex h-8 items-center justify-center gap-2 md:h-10 md:gap-3">
          {/* Texte d'annonce : « 10 places seulement • Cohorte très
              limité » — UNE SEULE LIGNE, ENTIÈREMENT VISIBLE sur tous
              les écrans (TASK 111 : le complément n'est plus masqué
              sous 480 px ; taille + crantage resserrés sous 400 px
              pour tenir dans 320 px de large). Texte EN GRAS. */}
          <p className="flex min-w-0 items-center whitespace-nowrap text-[0.625rem] font-bold uppercase tracking-[0.06em] min-[400px]:text-[0.6875rem] min-[400px]:tracking-[0.1em] md:text-xs md:tracking-[0.14em]">
            <span className="tabular-nums">{OFFRE.places} places seulement</span>
            <span
              aria-hidden="true"
              className="mx-1.5 h-1 w-1 shrink-0 rounded-full bg-white/80 min-[400px]:mx-2 md:mx-2.5"
            />
            <span>
              {/* TASK 109 (instruction propriétaire) : texte dicté
                  « Cohorte très limité » — remplace le prix. TASK 111 :
                  visible PARTOUT, mobile et tablette compris. */}
              Cohorte très limité
            </span>
          </p>
          {/* Bouton « S'inscrire » (TASK 113) → page d'inscription —
              UNIQUEMENT desktop (hidden md:inline-flex), JAMAIS sur
              /inscription ; balayage lumineux .btn-sweep (Task 113).
              TASK 114 (instruction propriétaire) : « ajoute cette icône
              de flèche au CTA de la bande rouge top » — icône ↗ (CtaArrow)
              après le libellé, animée au survol (.cta-with-arrow). */}
          {showButton ? (
            <Link
              href="/inscription"
              onClick={(e) => {
                if (window.location.pathname === "/inscription") {
                  e.preventDefault();
                  window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
                }
              }}
              className="btn-sweep cta-with-arrow hidden h-8 shrink-0 items-center justify-center whitespace-nowrap rounded-[8px] bg-white px-4 text-[0.8125rem] font-bold text-black transition-transform duration-[180ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:translate-y-0 md:inline-flex md:px-5 md:text-sm"
            >
              {CTA_LABELS.reserverPlace}
              <CtaArrow className="text-[1.15em]" />
            </Link>
          ) : null}
        </div>
      </Container>
    </header>
  );
}
