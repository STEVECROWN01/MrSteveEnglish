"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CTA_LABELS } from "@/lib/site";
import { CtaArrow } from "./buttons";
import { Container } from "./layout-primitives";
import { AnneeCourante } from "./annee-courante";
import { CarteUrgenceEthique } from "./carte-inaction";

/**
 * FOOTER (TASK 109 — instruction propriétaire) : les TROIS ICÔNES DE
 * RÉSEAUX SOCIAUX (Facebook, WhatsApp, YouTube) de l'angle inférieur
 * droit sont REMPLACÉES par un BOUTON CTA « Réserver ma place » vers
 * la page d'inscription — la fermeture de page est une action, pas une
 * navigation sociale. Un seul bloc, inchangé par ailleurs : copyright
 * TOTALEMENT À GAUCHE, le CTA À DROITE — aucun trait de séparation,
 * aucun menu de navigation.
 *
 * TASK 112 (instruction propriétaire) : sur la page /inscription, le
 * footer contient de nouveau la carte « Le coût de l'inaction » en
 * PREMIÈRE position (au-dessus de la rangée copyright + CTA) — prop
 * carteInaction, posée par la page. Sur l'accueil, le footer ne la
 * répète pas : la carte clôt déjà la section CTA finale, juste
 * au-dessus (permutation TASK 112 de home-page.tsx).
 *
 * Déjà sur /inscription : la navigation serait un no-op → remontée
 * douce en haut de page (même règle que l'ancien bouton de la bande
 * rouge). data-wa-cta : la barre CTA sticky mobile se range quand ce
 * bouton devient visible (un seul CTA à la fois).
 *
 * TASK 119 (instruction propriétaire) : « Sur la page description, dans
 * le footer de la page description, ne doit plus y avoir de bouton
 * s'inscrire parce que nous sommes déjà sur la page description. » —
 * l'accueil EST la page description de l'offre (méthode, témoignages,
 * prix, FAQ…) : son corps porte déjà tous les CTA « S'inscrire
 * maintenant » (hero, barre sticky mobile, carte Méthode, prix, CTA
 * final, carte d'inaction) — le bouton « S'inscrire » du footer y est
 * RETIRÉ (route "/" : plus que le copyright). Il subsiste sur les
 * autres pages où il apporte une navigation réelle (ex. /inscription :
 * remontée douce au formulaire).
 */
export function Footer({
  /** TASK 112 : true → la carte « Le coût de l'inaction » ouvre le
   * footer (page /inscription). */
  carteInaction = false,
}: {
  carteInaction?: boolean;
}) {
  /* TASK 119 : PAS de bouton « S'inscrire » dans le footer de la page
     description (l'accueil — route "/"), même règle que la bande
     rouge du header, dont le bouton n'apparaît jamais sur
     /inscription (Task 113). usePathname est déjà la règle établie
     (header.tsx) — même recette. */
  const pathname = usePathname();
  const afficherCta = pathname !== "/";

  return (
    <footer className="on-dark mt-auto bg-black text-white">
      {/* TASK 112 (instruction propriétaire) : carte « Le coût de
          l'inaction » en TÊTE de footer. Task 29 : la carte verre a
          besoin des nappes de couleur derrière elle pour que la
          translucidité se lise (même recette que la section CTA finale
          de l'accueil) ; le Container les clippe (overflow-hidden) —
          aucun débordement horizontal. */}
      {carteInaction ? (
        <Container className="relative overflow-hidden pb-8 pt-12 lg:pb-10 lg:pt-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[8rem] top-0 h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgba(255,26,26,0.32)_0%,transparent_62%)] blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[8rem] top-4 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,rgba(96,110,190,0.30)_0%,transparent_62%)] blur-2xl"
          />
          <CarteUrgenceEthique className="relative mx-auto max-w-[46rem]" />
        </Container>
      ) : null}
      <Container className="py-8 lg:py-10">
        {/* TASK 111 (instruction propriétaire) : sur MOBILE et
            TABLETTE, le bouton « Réserver ma place » vit AU-DESSUS du
            texte copyright (il apparaissait en dessous) — colonne
            inversée sous sm (flex-col-reverse), ligne ≥ sm comme
            avant (copyright à gauche, CTA à droite). */}
        <div className="flex flex-col-reverse gap-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="t-caption text-left text-white/60">
            {/* TASK 118 (instruction propriétaire) : « le texte de
                copyright devrait être “© Stevens Akpovi - 2026”, et
                l’année AUTOMATIQUE — 2027 en 2027, 2028 en 2028… » —
                AnneeCourante ré-injecte l’année réelle du jour à
                chaque visite (pas figée au build). */}
            © Stevens Akpovi - <AnneeCourante />
          </p>

          {/* TASK 109 : le CTA remplace les 3 icônes sociales de
              l'angle inférieur droit — bouton CTA rouge du site
              (reflet périodique), mène à l'inscription.
              TASK 114 (instruction propriétaire) : « ajoute cette icône
              de flèche à tous les CTA en rouge du site » — icône ↗
              (CtaArrow) après le libellé, animée au survol.
              TASK 119 (instruction propriétaire) : retiré de la page
              description (l'accueil) — footer = copyright seul là-bas. */}
          {afficherCta ? (
            <div className="flex shrink-0 items-center sm:justify-end">
              <span data-wa-cta className="inline-flex">
                <Link
                  href="/inscription"
                  onClick={(e) => {
                    if (window.location.pathname === "/inscription") {
                      e.preventDefault();
                      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
                    }
                  }}
                  className="btn btn-primary t-btn cta-with-arrow"
                >
                  {CTA_LABELS.reserverPlace}
                  <CtaArrow />
                </Link>
              </span>
            </div>
          ) : null}
        </div>
      </Container>
    </footer>
  );
}
