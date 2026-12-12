"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { CTA_LABELS } from "@/lib/site";
import { Eyebrow } from "./layout-primitives";
import { CtaArrow } from "./buttons";

/**
 * Carte « Le coût de l'inaction » — URGENCE ÉTHIQUE (instruction
 * propriétaire : l'urgence vient de la situation du prospect, jamais
 * d'un artifice, pas de faux compte à rebours).
 * Task 27 (instruction propriétaire) : cette carte vit désormais DANS LE
 * FOOTER — visible sur toutes les pages — au lieu d'être dupliquée page
 * par page. Sur l'accueil, la section CTA finale cède sa place à cette
 * carte globalisée (pas de double affichage consécutif).
 * Task 29 (instruction propriétaire) : apparence de VERRE TRANSPARENT
 * (glassmorphism), comme les cartes « Pour qui ? » — variante sombre
 * (fond noir, texte blanc) ; les nappes de couleur posées par les
 * sections hôtes (footer, CTA final) rendent la translucidité lisible.
 *
 * TASK 125 (instruction propriétaire) : « le bouton S'inscrire qui est
 * dans le footer en bas à droite, ce bouton devrait être sur la carte
 * le coût de l'inaction, totalement à la fin et centré horizontalement
 * dans la carte. » — avec `avecCta`, la carte se termine par le bouton
 * rouge « S'inscrire », centré (la carte qui clôt l'accueil, juste
 * au-dessus du footer, et celle du footer de la page /inscription).
 * • sur les autres pages du site : le bouton mène à /inscription ;
 * • sur /inscription (le formulaire est déjà affiché plus haut) : le
 *   bouton ramène en HAUT de la page, au formulaire — même défilement
 *   que le bouton « retour en haut » du site.
 * `data-wa-cta` : le bouton compte comme CTA principal pour la barre
 * CTA mobile (celle-ci ne s'affiche que si aucun CTA n'est visible).
 */
export function CarteUrgenceEthique({
  className,
  /** TASK 125 : true → bouton « S'inscrire » en fin de carte, centré. */
  avecCta = false,
}: {
  className?: string;
  avecCta?: boolean;
}) {
  const surInscription = usePathname() === "/inscription";

  const classesBouton = "btn btn-primary t-btn cta-with-arrow";

  /* TASK 125 : retour en haut de la page /inscription (formulaire). */
  function remonterAuFormulaire() {
    const mouvementReduit = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({ top: 0, left: 0, behavior: mouvementReduit ? "auto" : "smooth" });
  }

  return (
    <div className={cn("glass-card glass-dark p-6 md:p-8 lg:p-10", className)}>
      <Eyebrow className="text-white/75">Le coût de l&apos;inaction</Eyebrow>
      <p className="font-display mt-4 text-[1.375rem] leading-snug text-white md:text-[1.625rem] lg:text-[1.75rem]">
        Chaque mois où tu repousses ta pratique est un mois supplémentaire
        pendant lequel tu restes dans la même situation.
      </p>
      <p className="t-body mt-4 text-white/85">
        Ta prochaine opportunité ne commencera pas quand tu te sentiras
        parfaitement prêt. Commence maintenant.
      </p>
      {avecCta ? (
        <div className="mt-8 flex justify-center lg:mt-10" data-wa-cta>
          {surInscription ? (
            <button type="button" onClick={remonterAuFormulaire} className={classesBouton}>
              {CTA_LABELS.reserverPlace}
              <CtaArrow />
            </button>
          ) : (
            <Link href="/inscription" className={classesBouton}>
              {CTA_LABELS.reserverPlace}
              <CtaArrow />
            </Link>
          )}
        </div>
      ) : null}
    </div>
  );
}
