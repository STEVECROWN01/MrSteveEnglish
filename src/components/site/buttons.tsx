"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Boutons (DA §7, adaptés instruction propriétaire) :
 * — CtaButton (primaire) : fond Rouge #FF0000, texte blanc 18px/700,
 *   radius 8px, padding 16px/28px. Mène TOUJOURS à la page Contact
 *   (formulaire) — jamais directement à WhatsApp.
 * — SecondaryLink : contour noir 1.5px, fond transparent, texte noir.
 *   Navigation interne entre les pages du site.
 * Task 48 (vraies pages) : les href internes (commençant par « / »)
 * sont rendus par <Link> Next.js — navigation douce + préchargement
 * automatique ; les href externes (http…) restent des <a> classiques
 * dans un nouvel onglet.
 *
 * TASK 114 (instruction propriétaire) : « ajoute cette icône de flèche
 * à tous les CTA en rouge du site, sauf le bouton du formulaire
 * d'inscription » — tout CtaButton porte l'icône ↗ (CtaArrow) après
 * son libellé.
 */

/**
 * TASK 117 (instruction propriétaire) : « La préférence que je veux,
 * c'est l'animation au hover de l'icône flèche du CTA du header du
 * site du projet SteveMarketing » — l'animation du CTA du header de
 * STEVEMARKETING est un REMPLISSAGE PROGRESSIF qui entre PAR LE BAS
 * et COUVRE le bouton au survol (classe .btn-fill : un calque couleur
 * glisse translateY(101%) → 0, 0,4 s, cubic-bezier(0.22, 1, 0.36, 1))
 * pendant que le bouton se soulève légèrement — l'icône, ELLE, RESTE
 * IMMOBILE. L'ancien échange de deux flèches (celle de devant sortait
 * en haut à droite pendant que la seconde entrait en bas à gauche)
 * est SUPPRIMÉ au profit de CE remplissage, posé sur .cta-with-arrow
 * dans globals.css. L'icône ↗ reste UNIQUE et fixe — décorative,
 * masquée aux lecteurs d'écran (le libellé suffit).
 */
export function CtaArrow({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("cta-arrow", className)}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        focusable="false"
      >
        <path d="M7 17 17 7" />
        <path d="M8 7h9v9" />
      </svg>
    </span>
  );
}

export function CtaButton({
  href,
  children,
  className,
  ariaLabel,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  /* TASK 114 : icône ↗ après le libellé sur tous les CTA rouges. */
  const cls = cn("btn btn-primary t-btn cta-with-arrow", className);
  if (href.startsWith("/")) {
    return (
      <Link href={href} aria-label={ariaLabel} className={cls}>
        {children}
        <CtaArrow />
      </Link>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      className={cls}
    >
      {children}
      <CtaArrow />
    </a>
  );
}

export function SecondaryLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const cls = cn("btn btn-secondary t-btn", className);
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cls}
    >
      {children}
    </a>
  );
}
