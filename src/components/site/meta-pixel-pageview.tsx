"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { pixelEventId, trackPixelWithCAPI } from "@/lib/meta-pixel";

/**
 * TASK 59 — META PIXEL : PageView sur NAVIGATION INTERNE.
 *
 * Le site utilise les <Link> de Next.js (header, CTA, footer) : la
 * navigation entre pages se fait SANS rechargement complet — or le
 * code de base du pixel (layout.tsx) ne s'exécute qu'au chargement
 * d'une page. Sans ce composant, un visiteur qui arrive sur
 * l'accueil puis navigue vers /programme puis /inscription ne
 * compterait qu'UN SEUL PageView.
 *
 * Ce composant (rendu dans le layout racine, aucune sortie visuelle)
 * déclenche un PageView à chaque changement de chemin. Le PREMIER
 * rendu est ignoré : le PageView de l'arrivée sur le site est déjà
 * couvert par le code de base du layout (sinon il serait compté deux
 * fois).
 *
 * TASK 60 (instruction propriétaire) : la page /bienvenue (retour du
 * paiement réussi) n'émet AUCUN PageView — ni au chargement (le code
 * de base de layout.tsx saute cette route), ni en navigation interne
 * (exclusion ci-dessous). Seul l'événement « Purchase » y est suivi.
 *
 * TASK 90 : trackPixel envoie via fbq trackSingle sur LE PIXEL DU
 * TUNNEL de la page d'arrivée (pixel pre-launch ou principal) et
 * initialise ce pixel à la demande si besoin — une navigation interne
 * entre les deux tunnels ne peut JAMAIS envoyer un PageView sur le
 * mauvais pixel.
 *
 * TASK 129 — EVENT MATCH QUALITY : le PageView de NAVIGATION part
 * désormais AUSSI en COPIE SERVEUR (trackPixelWithCAPI) avec le MÊME
 * event_id que la copie navigateur → déduplication automatique,
 * comme Lead/InitiateCheckout/Purchase. La bibliothèque attache
 * d'elle-même les PII de la fiche d'inscription (email, téléphone,
 * prénom, nom, ville, pays) quand le visiteur s'est déjà inscrit, et
 * l'external_id TOUJOURS → la copie serveur du PageView est riche,
 * l'Event Match Quality de l'événement « Page View » cesse d'être
 * un événement quasi vide côté serveur (alerte « Update
 * Recommended » Events Manager visée par cette correction). */
export function MetaPixelPageView() {
  const pathname = usePathname();
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (pathname?.startsWith("/bienvenue")) return; // Task 60
    /* TASK 133 — la page /thanks (remerciement des paiements en
     *  tranches) est une page post-paiement : AUCUN PageView non
     *  plus (même convention que /bienvenue — les entonnoirs Meta du
     *  site restent propres). */
    if (pathname?.startsWith("/thanks")) return; // Task 133
    void trackPixelWithCAPI("PageView", undefined, {
      eventId: pixelEventId("pv"),
    });
  }, [pathname]);

  return null;
}
