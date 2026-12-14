"use client";

import { MESSAGE_AIDE_WHATSAPP, waLink } from "@/lib/site";
import { Container } from "./layout-primitives";
import { AnneeCourante } from "./annee-courante";
import { CarteUrgenceEthique } from "./carte-inaction";
import { WhatsAppGlyph } from "./icons";
import { pixelEventId, trackPixelWithCAPI } from "@/lib/meta-pixel";

/**
 * FOOTER (TASK 109 — instruction propriétaire) : les TROIS ICÔNES DE
 * RÉSEAUX SOCIAUX (Facebook, WhatsApp, YouTube) de l'angle inférieur
 * droit sont REMPLACÉES par une ACTION — la fermeture de page est une
 * action, pas une navigation sociale. Un seul bloc : copyright
 * TOTALEMENT À GAUCHE, action À DROITE — aucun trait de séparation,
 * aucun menu de navigation.
 *
 * TASK 112 (instruction propriétaire) : sur la page /inscription, le
 * footer contient de nouveau la carte « Le coût de l'inaction » en
 * PREMIÈRE position (au-dessus de la rangée copyright + action) — prop
 * carteInaction, posée par la page. Sur l'accueil, le footer ne la
 * répète pas : la carte clôt déjà la section CTA finale, juste
 * au-dessus (permutation TASK 112 de home-page.tsx).
 *
 * TASK 125 (instruction propriétaire) : le bouton « S'inscrire » du
 * footer QUITTE le footer pour la carte « Le coût de l'inaction »
 * (fin de carte, centré — prop `avecCta` de CarteUrgenceEthique).
 * À sa place, l'angle inférieur droit porte une ICÔNE WHATSAPP aux
 * couleurs officielles (logo blanc sur vert WhatsApp), avec balayage
 * lumineux : un clic ouvre la conversation WhatsApp du coach avec un
 * message d'aide pré-rédigé (« je veux m'inscrire mais je ne sais pas
 * comment faire »). L'icône est affichée sur TOUTES les pages, la page
 * /inscription comprise. Sur mobile, elle reste TOTALEMENT À DROITE sur
 * la MÊME LIGNE que le texte copyright (la rangée n'est plus inversée).
 */
export function Footer({
  /** TASK 112 : true → la carte « Le coût de l'inaction » ouvre le
   footer (page /inscription). */
  carteInaction = false,
}: {
  carteInaction?: boolean;
}) {
  return (
    <footer className="on-dark mt-auto bg-black text-white">
      {/* TASK 112 (instruction propriétaire) : carte « Le coût de
          l'inaction » en TÊTE de footer. Task 29 : la carte verre a
          besoin des nappes de couleur derrière elle pour que la
          translucidité se lise (même recette que la section CTA finale
          de l'accueil) ; le Container les clippe (overflow-hidden) —
          aucun débordement horizontal.
          TASK 125 : cette carte porte le bouton « S'inscrire » — sur
          cette page, il ramène en haut, au formulaire. */}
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
          <CarteUrgenceEthique className="relative mx-auto max-w-[46rem]" avecCta />
        </Container>
      ) : null}
      <Container className="py-8 lg:py-10">
        {/* TASK 125 : une seule rangée sur tous les écrans — copyright à
            gauche, icône WhatsApp à droite (même ligne sur mobile). */}
        <div className="flex items-center justify-between gap-4">
          <p className="t-caption text-left text-white/60">
            {/* TASK 118 (instruction propriétaire) : « le texte de
                copyright devrait être “© Stevens Akpovi - 2026”, et
                l’année AUTOMATIQUE — 2027 en 2027, 2028 en 2028… » —
                AnneeCourante ré-injecte l’année réelle du jour à
                chaque visite (pas figée au build). */}
            © Stevens Akpovi - <AnneeCourante />
          </p>

          {/* TASK 125 : icône WhatsApp (couleur et logo officiels,
              balayage lumineux — classe .btn-wa de globals.css). Le
              lien ouvre WhatsApp dans un nouvel onglet, message d'aide
              déjà rédigé ; le numéro lui-même n'est jamais affiché.
              TASK 127 (instruction propriétaire) : le clic est
              PISTÉ — un événement « Lead » part automatiquement vers
              Meta (pixel navigateur + copie serveur, déduplication
              event_id — même tunnel que le formulaire) au moment
              même du clic, AVANT la redirection vers WhatsApp. La
              copie serveur part en keepalive : elle survit à
              l'ouverture de l'onglet WhatsApp, la copie navigateur
              part immédiatement au clic. */}
          <a
            href={waLink(MESSAGE_AIDE_WHATSAPP)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contacter Coach Stevens sur WhatsApp — aide pour l’inscription"
            title="Besoin d’aide pour t’inscrire ? Écris à Coach Stevens sur WhatsApp"
            className="btn-wa"
            onClick={() => {
              /* Un Lead par clic : event_id unique, fire-and-forget —
                 la navigation vers WhatsApp n'est jamais retardée. */
              trackPixelWithCAPI(
                "Lead",
                {
                  content_name: "Bouton WhatsApp footer — aide à l’inscription",
                  content_category: "Coaching anglais",
                },
                { eventId: pixelEventId("wa-footer") },
              );
            }}
          >
            <WhatsAppGlyph className="h-7 w-7" />
          </a>
        </div>
      </Container>
    </footer>
  );
}
