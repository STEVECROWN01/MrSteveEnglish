import { cn } from "@/lib/utils";

/**
 * LOGOS DES MOYENS DE PAIEMENT (Task 108 — logos OFFICIELS auto-hébergés ;
 * Task 109 — instruction propriétaire : le logo Bitcoin est SUPPRIMÉ
 * partout, il reste 7 logos ; MTN MoMo et Celtiis Cash couvrent
 * désormais ENTIÈREMENT leur espace réservé, sans blancs internes).
 *
 * Les 7 marques affichées : MTN MoMo, Moov Money, Wave, Orange Money,
 * Celtiis Cash, Visa, MasterCard — sous le libellé « Paiement
 * sécurisé » des boutons d'achat (carte « Prix de lancement », carte
 * décision « 10 places seulement », formulaire d'inscription).
 *
 * SOURCES DES LOGOS (officielles) — fichiers AUTO-HÉBERGÉS dans
 * public/assets/logos/ (aucune image distante) :
 *   - mtn-momo.png     : logo officiel MoMo (portail MTN momoapi.mtn.com)
 *   - moov-money.png   : logo officiel Moov Africa (moov-africa.bf)
 *   - wave.png         : logo officiel Wave (wave.com)
 *   - orange-money.png : logo officiel Orange Money (Wikimedia Commons)
 *   - celtiis-cash.png : logo officiel Celtiis (celtiis.bj) — PNG
 *                        ROGNÉ (Task 109 : marge transparente interne
 *                        de ~40 px supprimée, 177×200 → 173×159, le
 *                        visuel couvre désormais tout le fichier)
 *
 * HABILLAGE (deux modes, hauteur de rangée UNIFORME ~20 px) :
 *   - pastille blanche : logo 14 px centré (padding 3/2 px, coins 4 px,
 *     fine bordure neutre) — Moov, Wave, Orange Money, Visa, MasterCard ;
 *   - COUVERTURE COMPLÈTE (Task 109, instruction propriétaire : MTN MoMo
 *     et Celtiis Cash « doivent couvrir entièrement l'espace réservé,
 *     sans blancs internes ») : le logo REMPLIT le badge entier
 *     (18 px d'image + bordure = 20 px, zéro padding, zéro blanc) —
 *     carré bleu MoMo plein et logo Celtiis plein cadre.
 */

/* Dimension naturelle de chaque logo (fichier sous /public).
 * fill : couverture complète du badge (MTN MoMo, Celtiis Cash). */
const PAYMENT_LOGO_SOURCES = [
  { src: "/assets/logos/mtn-momo.png", alt: "MTN MoMo", iw: 153, ih: 153, fill: true },
  { src: "/assets/logos/moov-money.png", alt: "Moov Money", iw: 325, ih: 150 },
  { src: "/assets/logos/wave.png", alt: "Wave", iw: 230, ih: 101 },
  { src: "/assets/logos/orange-money.png", alt: "Orange Money", iw: 430, ih: 115 },
  { src: "/assets/logos/celtiis-cash.png", alt: "Celtiis Cash", iw: 173, ih: 159, fill: true },
] as const;

const LOGO_HEIGHT = 14;
const FILL_HEIGHT = 18; /* image pleine + 2×1 px de bordure = badge 20 px */

/** Badge d'un logo officiel : pastille blanche (padding) ou couverture
 *  complète (fill — le visuel remplit tout le badge, zéro blanc). */
function LogoBadge({
  src,
  alt,
  iw,
  ih,
  fill,
}: {
  src: string;
  alt: string;
  iw: number;
  ih: number;
  fill?: boolean;
}) {
  const h = fill ? FILL_HEIGHT : LOGO_HEIGHT;
  const w = Math.round((iw * h) / ih);
  return (
    <span
      role="img"
      aria-label={alt}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-[4px]",
        fill ? "overflow-hidden bg-white p-0" : "bg-white px-[3px] py-[2px]",
      )}
      style={{ border: "1px solid rgba(0, 0, 0, 0.12)" }}
    >
      <img src={src} alt="" width={w} height={h} aria-hidden="true" />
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
