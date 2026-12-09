import { cn } from "@/lib/utils";

/**
 * LOGOS DES MOYENS DE PAIEMENT (Task 107 — instruction propriétaire) :
 * rangée de badges des moyens de paiement acceptés par la page de
 * paiement Maketou — MTN MoMo, Moov Money, Wave, Orange Money,
 * Celtiis Cash, Visa, MasterCard, Crypto — affichée SOUS le libellé
 * « Paiement sécurisé » des boutons d'achat (carte « Prix de
 * lancement », carte décision « 10 places seulement », formulaire
 * d'inscription), exactement comme sous les boutons d'achat des pages
 * de vente des boutiques en ligne Maketou et Chariow.
 *
 * BADGES SVG INLINE (aucune image distante — aucune dépendance réseau,
 * aucun chargement bloquant, rendu déterministe) : chaque badge
 * reproduit les COULEURS DE MARQUE du moyen de paiement sur une seule
 * ligne, hauteur moyenne 28 px (h-7), coins 4 px, fine bordure neutre —
 * même langage que les bandes de paiement des e-commerces. Marques
 * simplifiées (mot + couleur caractéristique) : usage descriptif de
 * compatibilité de paiement, conforme aux usages des boutiques en
 * ligne. Texte des SVG en polices système (Arial) : rendu garanti sur
 * tous les navigateurs, aucune police web à charger.
 */

/* Texte centré verticalement dans un badge (baseline ajustée à 0.5em
   au-dessus du centre — compensation des jambées de police). */
function badgeText(
  x: number,
  fill: string,
  fontSize: number,
  fontWeight: number,
  children: string,
  letterSpacing = 0.3,
) {
  return (
    <text
      x={x}
      y="14.5"
      textAnchor="middle"
      dominantBaseline="central"
      fill={fill}
      fontFamily="Arial, Helvetica, sans-serif"
      fontSize={fontSize}
      fontWeight={fontWeight}
      letterSpacing={letterSpacing}
    >
      {children}
    </text>
  );
}

/** Cadre commun d'un badge : hauteur H (défaut 20 — calibre compact des
 *  bandes de paiement e-commerce), coins arrondis 4, fine bordure. Le
 *  viewBox reste calibré sur 28 ; la largeur rendue est mise à
 *  l'échelle proportionnellement. */
function Badge({
  width,
  height = 20,
  fill,
  children,
  ariaLabel,
  dark,
}: {
  width: number;
  height?: number;
  fill: string;
  children: React.ReactNode;
  ariaLabel: string;
  dark?: boolean;
}) {
  const w = Math.round((width * height) / 28);
  return (
    <span
      role="img"
      aria-label={ariaLabel}
      className="inline-flex shrink-0 items-center"
    >
      <svg
        width={w}
        height={height}
        viewBox={`0 0 ${width} 28`}
        aria-hidden="true"
        focusable="false"
      >
        <rect
          x="0.5"
          y="0.5"
          width={width - 1}
          height="27"
          rx="4"
          fill={fill}
          stroke={dark ? "rgba(255,255,255,0.28)" : "rgba(0,0,0,0.12)"}
        />
        {children}
      </svg>
    </span>
  );
}

export function PaymentLogos({ className }: { className?: string }) {
  return (
    <div
      className={cn("flex flex-wrap items-center justify-center gap-1", className)}
      aria-label="Moyens de paiement acceptés"
    >
      {/* MTN MoMo — jaune MTN, texte noir (QA : largeur 70 pour que le
          libellé tienne INTEGRALEMENT dans le badge, mesuré 64 u). */}
      <Badge width={70} fill="#FFCC00" ariaLabel="MTN MoMo">
        {badgeText(35, "#000000", 12, 700, "MTN MoMo", 0)}
      </Badge>

      {/* Moov Money — bleu Moov, texte blanc. */}
      <Badge width={80} fill="#0077C8" ariaLabel="Moov Money" dark>
        {badgeText(40, "#FFFFFF", 12.5, 700, "Moov Money", 0)}
      </Badge>

      {/* Wave — bleu Wave, texte blanc. */}
      <Badge width={54} fill="#1DADE0" ariaLabel="Wave" dark>
        {badgeText(27, "#FFFFFF", 14, 700, "Wave", 0)}
      </Badge>

      {/* Orange Money — orange Orange, texte blanc. */}
      <Badge width={90} fill="#FF7900" ariaLabel="Orange Money" dark>
        {badgeText(45, "#FFFFFF", 11.5, 700, "Orange Money", 0)}
      </Badge>

      {/* Celtiis Cash — teal Celtiis, texte blanc. */}
      <Badge width={86} fill="#00A19B" ariaLabel="Celtiis Cash" dark>
        {badgeText(43, "#FFFFFF", 11.5, 700, "Celtiis Cash", 0)}
      </Badge>

      {/* Visa — fond blanc, wordmark bleu marine italique. */}
      <Badge width={54} fill="#FFFFFF" ariaLabel="Visa">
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
      </Badge>

      {/* MasterCard — fond blanc, deux cercles entrelacés (symbole
          officiel simplifié, reconnu sans wordmark). */}
      <Badge width={46} fill="#FFFFFF" ariaLabel="MasterCard">
        <circle cx="17.5" cy="14" r="9.5" fill="#EB001B" />
        <circle cx="28.5" cy="14" r="9.5" fill="#F79E1B" />
        <path
          d="M23 6.3a9.5 9.5 0 0 0 0 15.4 9.5 9.5 0 0 0 0-15.4Z"
          fill="#FF5F00"
        />
      </Badge>

      {/* Crypto — fond orange Bitcoin, texte blanc. */}
      <Badge width={58} fill="#F7931A" ariaLabel="Crypto" dark>
        {badgeText(29, "#FFFFFF", 12.5, 700, "Crypto", 0)}
      </Badge>
    </div>
  );
}
