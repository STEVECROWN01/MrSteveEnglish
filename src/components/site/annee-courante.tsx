"use client";

import { useEffect, useRef } from "react";

/**
 * TASK 118 (instruction propriétaire) — le texte de copyright devient
 * « © Stevens Akpovi - 2026 » ET l'année est AUTOMATIQUE : « lorsque
 * nous rentrons en 2027 ça se met à jour automatiquement… comme sur
 * le web ».
 *
 * POURQUOI un composant client dédié : les pages sont PRÉ-GÉNÉRÉES au
 * build — une année évaluée au rendu serveur resterait figée dans le
 * HTML servi pour toujours (2026 même en 2028).
 *
 * MÉCANIQUE : le rendu initial porte l'année du build (repli propre
 * si JavaScript est désactivé — l'année du build reste affichée),
 * PUIS l'effet corrige le texte du DOM EN DIRECT avec l'année réelle
 * du jour (écriture DOM directe via ref — pas de setState : un état
 * n'aurait PAS garanti la correction, React pouvant considérer son
 * rendu inchangé et ne jamais réécrire le texte du DOM conservé au
 * serveur). Chaque visite corrige donc l'année affichée : 2027 dès
 * 2027, 2028 dès 2028 — en temps réel, sans nouveau build.
 * suppressHydrationWarning : la divergence éventuelle (année du build
 * ≠ année du jour) reste silencieuse au lieu d'échouer.
 */
export function AnneeCourante() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const annee = String(new Date().getFullYear());
    if (el.textContent !== annee) el.textContent = annee;
  }, []);
  return (
    <span suppressHydrationWarning ref={ref}>
      {new Date().getFullYear()}
    </span>
  );
}
