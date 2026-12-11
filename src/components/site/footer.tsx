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
 * TASK 119 CORRIGÉE (instruction propriétaire) : « quand on est sur
 * la page d'accueil, le bouton S'inscrire doit être dans le footer.
 * Mais quand on est sur la page d'inscription, on ne doit pas voir le
 * bouton S'inscrire… parce que nous sommes déjà sur la page
 * d'inscription, donc il est inutile sur la page d'inscription. » —
 * le bouton « S'inscrire » du footer est masqué sur la SEULE page
 * /inscription (auto-référence : il y mènerait déjà). Il RESTE
 * VISIBLE partout ailleurs, et EN PARTICULIER sur l'accueil (premier
 * lieu d'où l'on s'inscrit) — même règle que la bande rouge du
 * header (Task 109/113 : showButton = pathname !== "/inscription").
 */
export function Footer({
  /** TASK 112 : true → la carte « Le coût de l'inaction » ouvre le
   * footer (page /inscription). */
  carteInaction = false,
}: {
  carteInaction?: boolean;
}) {
  /* TASK 119 corrigée : PAS de bouton « S'inscrire » dans le footer
     sur la page /inscription UNIQUEMENT — on y est déjà, il serait
     auto-référentiel. Partout ailleurs (accueil en tête) il reste
     affiché — même recette que la bande rouge du header (Task 113). */
  const pathname = usePathname();
  const afficherCta = pathname !== "/inscription";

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
              TASK 119 corrigée : masqué sur /inscription uniquement —
              sur l'accueil et les autres pages il reste affiché. */}
          {afficherCta ? (
            <div className="flex shrink-0 items-center sm:justify-end">
              <span data-wa-cta className="inline-flex">
                <Link
                  href="/inscription"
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
