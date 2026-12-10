import { cn } from "@/lib/utils";

/**
 * LOGOS DES MOYENS DE PAIEMENT (Task 108 — logos OFFICIELS auto-hébergés ;
 * Task 109 — instruction propriétaire : le logo Bitcoin est SUPPRIMÉ
 * partout, il reste 7 logos).
 *
 * TASK 113 (instruction propriétaire) — RETOUR À LA PASTILLE UNIFIÉE :
 * « les logos MTN Money et Celtiis Cash doivent avoir des border-radius
 * EXACTEMENT comme les border-radius des autres logos… sur la même
 * ligne, avec la même hauteur et le même border-radius. » Le mode
 * « couverture totale » (Task 111 — badge sans pastille, sans bordure,
 * sans arrondi) est ABANDONNÉ : les 7 marques vivent sur la MÊME
 * pastille blanche (logo 14 px centré, padding 3/2 px, coins 4 px,
 * fine bordure neutre) — même hauteur de badge (20 px), même ligne
 * (flex items-center), mêmes coins arrondis partout.
 *
 * PNG RE-RENDUS (Task 113) :
 *   - celtiis-cash.png : re-render du SVG officiel — le nom
 *     « celtiis » à l'intérieur est désormais BLANC (« ça doit être
 *     blanc pour que ce soit lisible » — instruction propriétaire),
 *     feuilles vertes conservées, tagline coupée, carré à coins
 *     arrondis transparents (même langage qu'une icône d'appli) ;
 *   - mtn-momo.png : coins arrondis transparents ajoutés (rayon 21 %).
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
 *   - celtiis-cash.png : logo officiel Celtiis (celtiis.bj, SVG re-rendu)
 *   (bitcoin.png : SUPPRIMÉ du dépôt — Task 111, fichier restant)
 *
 * HABILLAGE (hauteur de rangée UNIFORME 20 px partout — Task 113 :
 * TOUTES les marques sur la même pastille) : logo 14 px centré
 * (padding 3/2 px, coins 4 px, fine bordure neutre).
 */

/* Dimension naturelle de chaque logo (fichier sous /public). */
const PAYMENT_LOGO_SOURCES = [
  { src: "/assets/logos/mtn-momo.png", alt: "MTN MoMo", iw: 153, ih: 153 },
  { src: "/assets/logos/moov-money.png", alt: "Moov Money", iw: 325, ih: 150 },
  { src: "/assets/logos/wave.png", alt: "Wave", iw: 230, ih: 101 },
  { src: "/assets/logos/orange-money.png", alt: "Orange Money", iw: 430, ih: 115 },
  { src: "/assets/logos/celtiis-cash.png", alt: "Celtiis Cash", iw: 444, ih: 408 },
] as const;

const LOGO_HEIGHT = 14;

/** Badge d'un logo officiel : pastille blanche identique pour les 7
 *  marques (Task 113) — même hauteur, même ligne, mêmes coins 4 px. */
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

      {/* Visa — fond blanc, wordmark bleu marine italique — TASK 113 :
          même PASTILLE que les autres marques (coins 4 px, bordure
          neutre, padding) : radius identique sur les 7 badges. */}
      <span
        role="img"
        aria-label="Visa"
        className="inline-flex shrink-0 items-center justify-center rounded-[4px] bg-white px-[3px] py-[2px]"
        style={{ border: "1px solid rgba(0, 0, 0, 0.12)" }}
      >
        <svg
          width={27}
          height={14}
          viewBox="0 0 54 28"
          aria-hidden="true"
          focusable="false"
        >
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
          officiel simplifié, reconnu sans wordmark) — TASK 113 : même
          PASTILLE que les autres (coins 4 px). */}
      <span
        role="img"
        aria-label="MasterCard"
        className="inline-flex shrink-0 items-center justify-center rounded-[4px] bg-white px-[3px] py-[2px]"
        style={{ border: "1px solid rgba(0, 0, 0, 0.12)" }}
      >
        <svg
          width={23}
          height={14}
          viewBox="0 0 46 28"
          aria-hidden="true"
          focusable="false"
        >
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
