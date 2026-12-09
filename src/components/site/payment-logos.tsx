import { cn } from "@/lib/utils";

/**
 * LOGOS DES MOYENS DE PAIEMENT (Task 108 — instruction propriétaire :
 * « Pourquoi tu n'as pas affiché le logo réel des autres ? Il faut
 * remplacer par le logo réel ») : MTN MoMo, Moov Money, Wave, Orange
 * Money, Celtiis Cash et Crypto affichent désormais leur LOGO OFFICIEL
 * (image), Visa et MasterCard conservent leurs badges SVG inline
 * (wordmark bleu + cercles entrelacés). Affichage sous le libellé
 * « Paiement sécurisé » des boutons d'achat (carte « Prix de
 * lancement », carte décision « 10 places seulement », formulaire
 * d'inscription), comme sous les boutons d'achat des pages de vente.
 *
 * SOURCES DES LOGOS (officielles) — fichiers AUTO-HÉBERGÉS dans
 * public/assets/logos/ (aucune image distante, aucune dépendance
 * réseau, rendu déterministe) :
 *   - mtn-momo.png     : logo officiel MoMo (portail MTN momoapi.mtn.com)
 *   - moov-money.png   : logo officiel Moov Africa (moov-africa.bf)
 *   - wave.png         : logo officiel Wave (wave.com — icône pingouin
 *                        + wordmark)
 *   - orange-money.png : logo officiel Orange Money (fichier
 *                        « Logo Orange Money » de Wikimedia Commons)
 *   - celtiis-cash.png : logo officiel Celtiis (celtiis.bj)
 *   - bitcoin.png      : logo officiel Bitcoin (bitcoin.org — pièce
 *                        orange + wordmark ; représente « Crypto »)
 *
 * HABILLAGE : chaque logo est posé sur une pastille BLANCHE (hauteur
 * 20 px, coins 4 px, fine bordure neutre, logo 14 px centré) — même
 * langage que les badges Visa / MasterCard et que les bandes de
 * paiement des e-commerces ; logos et textes des images réduits
 * à l'échelle, rangée alignée sur une ligne commune (flex, gap 4 px,
 * repli centré sur 2 lignes sur mobile). Usage descriptif de
 * compatibilité de paiement, conforme aux usages des boutiques en
 * ligne.
 */

/* Dimension naturelle de chaque logo (fichier sous /public). */
const PAYMENT_LOGO_SOURCES = [
  { src: "/assets/logos/mtn-momo.png", alt: "MTN MoMo", iw: 153, ih: 153 },
  { src: "/assets/logos/moov-money.png", alt: "Moov Money", iw: 325, ih: 150 },
  { src: "/assets/logos/wave.png", alt: "Wave", iw: 230, ih: 101 },
  { src: "/assets/logos/orange-money.png", alt: "Orange Money", iw: 430, ih: 115 },
  { src: "/assets/logos/celtiis-cash.png", alt: "Celtiis Cash", iw: 177, ih: 200 },
  { src: "/assets/logos/bitcoin.png", alt: "Crypto — Bitcoin", iw: 480, ih: 100 },
] as const;

const LOGO_HEIGHT = 14;

/** Pastille commune d'un logo officiel : hauteur totale 20 px (logo
 * 14 px + marges 2 px verticales), coins arrondis 4, fine bordure,
 * logo réduit au rapport d'aspect du fichier (aucune déformation). */
function LogoBadge({
  src,
  alt,
  iw,
  ih,
}: {
  src: string;
  alt: string;
  iw: number;
  ih: number;
}) {
  const w = Math.round((iw * LOGO_HEIGHT) / ih);
  return (
    <span
      role="img"
      aria-label={alt}
      className="inline-flex shrink-0 items-center justify-center rounded-[4px] bg-white px-[3px] py-[2px]"
      style={{ border: "1px solid rgba(0, 0, 0, 0.12)" }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- logo local statique, rendu déterministe */}
      <img src={src} alt="" width={w} height={LOGO_HEIGHT} aria-hidden="true" />
    </span>
  );
}

export function PaymentLogos({ className }: { className?: string }) {
  return (
    <div
      className={cn("flex flex-wrap items-center justify-center gap-1", className)}
      aria-label="Moyens de paiement acceptés"
    >
      {PAYMENT_LOGO_SOURCES.map((logo) => (
        <LogoBadge key={logo.src} {...logo} />
      ))}

      {/* Visa — fond blanc, wordmark bleu marine italique (inchangé). */}
      <span
        role="img"
        aria-label="Visa"
        className="inline-flex shrink-0 items-center"
      >
        <svg
          width={39}
          height={20}
          viewBox="0 0 54 28"
          aria-hidden="true"
          focusable="false"
        >
          <rect
            x="0.5"
            y="0.5"
            width="53"
            height="27"
            rx="4"
            fill="#FFFFFF"
            stroke="rgba(0,0,0,0.12)"
          />
          <text
            x="27"
            y="15"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#1A1F71"
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="15"
            fontWeight="800"
            fontStyle="italic"
            letterSpacing="0.5"
          >
            VISA
          </text>
        </svg>
      </span>

      {/* MasterCard — fond blanc, deux cercles entrelacés (symbole
          officiel simplifié, reconnu sans wordmark — inchangé). */}
      <span
        role="img"
        aria-label="MasterCard"
        className="inline-flex shrink-0 items-center"
      >
        <svg
          width={33}
          height={20}
          viewBox="0 0 46 28"
          aria-hidden="true"
          focusable="false"
        >
          <rect
            x="0.5"
            y="0.5"
            width="45"
            height="27"
            rx="4"
            fill="#FFFFFF"
            stroke="rgba(0,0,0,0.12)"
          />
          <circle cx="17.5" cy="14" r="9.5" fill="#EB001B" />
          <circle cx="28.5" cy="14" r="9.5" fill="#F79E1B" />
          <path
            d="M23 6.3a9.5 9.5 0 0 0 0 15.4 9.5 9.5 0 0 0 0-15.4Z"
            fill="#FF5F00"
          />
        </svg>
      </span>
    </div>
  );
}
