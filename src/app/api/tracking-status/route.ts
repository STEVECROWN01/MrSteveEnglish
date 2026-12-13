import { NextResponse } from "next/server";
import { trackingAllowedForHeaders } from "@/lib/meta-capi";

/**
 * ROUTE API — STATUT DU TRACKING POUR CE VISITEUR (TASK 127).
 *
 * GET /api/tracking-status → { allowed: true | false }
 *
 * Instruction propriétaire : « je vais ajouter des variables dans
 * l'environnement, des variables sur Vercel. Et cette variable sera
 * l'adresse IP de mon appareil… lorsque je vais visiter le site ou
 * effectuer des actions sur le site sur cet appareil-là, ça ne va
 * pas envoyer les événements de tracking à Meta. » Deux appareils →
 * deux variables (configurer une seule ou les deux).
 *
 * Le code de base du pixel (layout.tsx) interroge cette route au
 * chargement de chaque page : allowed = false → le pixel Meta n'est
 * PAS chargé du tout (ni fbevents.js, ni init, ni PageView) et la
 * bibliothèque meta-pixel.ts n'envoie AUCUN événement ; allowed =
 * true → comportement inchangé (double envoi navigateur + serveur).
 * La décision est mise en cache pour la session du navigateur
 * (sessionStorage) : une seule requête par session, pas de
 * ralentissement des navigations suivantes.
 *
 * La route /api/meta-conversions applique le MÊME contrôle côté
 * serveur (défense en profondeur) : même un navigateur qui aurait
 * exécuté une ancienne version du code ne peut pas faire partir
 * d'événement serveur depuis une IP exclue.
 *
 * AUCUNE donnée personnelle : la réponse ne contient QUE le booléen
 * allowed — jamais l'IP du visiteur, jamais la liste d'exclusion.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const allowed = trackingAllowedForHeaders(request.headers);
  return NextResponse.json(
    { allowed },
    /* no-store : la décision est propre à l'IP de CHAQUE visiteur —
       elle ne doit jamais être mise en cache par un intermédiaire. */
    { headers: { "Cache-Control": "no-store" } },
  );
}
