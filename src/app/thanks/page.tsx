import type { Metadata } from "next";
import { ThanksPage } from "@/components/site/pages/thanks-page";
import { PageShell } from "@/components/site/page-shell";

/**
 * TASK 133 — PAGE REMERCIEMENT (/thanks) : URL de remerciement des
 * PAIEMENTS EN TRANCHES du programme (70 000 FCFA en 03 tranches :
 * 25 000 à l'inscription, 25 000 un mois après, 20 000 deux mois
 * après — instruction propriétaire).
 *
 * — URL /thanks, page appelée « Remerciement » (« dans l'URL, au
 *   lieu de remerciement, on va dire Thanks. Mais sur la page, on
 *   va appeler ça remerciement ») ;
 * — NON INDEXABLE, comme /bienvenue : page privée post-paiement —
 *   robots noindex + exclue du sitemap + interdite dans robots.txt ;
 * — RELIÉE À AUCUNE page actuelle : uniquement accessible via
 *   l'URL que le propriétaire configure comme URL de retour dans
 *   son système de paiement (aucun lien du site n'y mène) ;
 * — Page FOCALISÉE (PageShell focused) : ni header ni footer —
 *   un seul contenu : remerciement + formulaire du reçu avec
 *   dropdown de la tranche + bouton de téléchargement.
 *
 * PIXEL : la page est traitée comme les pages post-paiement — le
 * PageView du code de base de layout.tsx est SAUTÉ sur /thanks
 * (même convention que /bienvenue, Task 60 : les visites de retour
 * de paiement ne polluent pas l'entonnoir du site principal), et
 * AUCUN Purchase n'y est émis (le propriétaire n'a pas rattaché
 * cette page à un tunnel publicitaire ; les entonnoirs Meta
 * demeurent strictement séparés — Task 90). Le <PixelNoscript/>
 * n'y est pas rendu (comme /bienvenue).
 */
export const metadata: Metadata = {
  title: "Remerciement — Merci pour ta confiance | Stevens AKPOVI",
  description:
    "Merci pour ta confiance. Télécharge ton reçu de paiement en tranches du programme « De COMPRENDRE à PARLER™ ».",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return (
    <PageShell focused>
      <ThanksPage />
    </PageShell>
  );
}
