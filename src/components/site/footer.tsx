import Link from "next/link";
import { CTA_LABELS } from "@/lib/site";
import { Container } from "./layout-primitives";

/**
 * FOOTER (TASK 109 — instruction propriétaire) : les TROIS ICÔNES DE
 * RÉSEAUX SOCIAUX (Facebook, WhatsApp, YouTube) de l'angle inférieur
 * droit sont REMPLACÉES par un BOUTON CTA « Réserver ma place » vers
 * la page d'inscription — la fermeture de page est une action, pas une
 * navigation sociale. Un seul bloc, inchangé par ailleurs : copyright
 * TOTALEMENT À GAUCHE, le CTA À DROITE — aucun trait de séparation,
 * aucun menu de navigation.
 *
 * Déjà sur /inscription : la navigation serait un no-op → remontée
 * douce en haut de page (même règle que l'ancien bouton de la bande
 * rouge). data-wa-cta : la barre CTA sticky mobile se range quand ce
 * bouton devient visible (un seul CTA à la fois).
 */
export function Footer() {
  return (
    <footer className="on-dark mt-auto bg-black text-white">
      <Container className="py-8 lg:py-10">
        {/* TASK 111 (instruction propriétaire) : sur MOBILE et
            TABLETTE, le bouton « Réserver ma place » vit AU-DESSUS du
            texte copyright (il apparaissait en dessous) — colonne
            inversée sous sm (flex-col-reverse), ligne ≥ sm comme
            avant (copyright à gauche, CTA à droite). */}
        <div className="flex flex-col-reverse gap-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="t-caption text-left text-white/60">
            © {new Date().getFullYear()} Stevens AKPOVI — Coach d&apos;anglais en
            ligne.
          </p>

          {/* TASK 109 : le CTA remplace les 3 icônes sociales de
              l'angle inférieur droit — bouton CTA rouge du site
              (reflet périodique), mène à l'inscription. */}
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
                className="btn btn-primary t-btn"
              >
                {CTA_LABELS.reserverPlace}
              </Link>
            </span>
          </div>
        </div>
      </Container>
    </footer>
  );
}
