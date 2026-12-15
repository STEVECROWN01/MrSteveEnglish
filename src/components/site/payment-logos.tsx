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
 * TASK 114 (instruction propriétaire) — MTN MoMO ET CELTIIS CASH
 * REMPLISSENT ENTIÈREMENT LEUR EMPLACEMENT : « au niveau du logo MTN
 * Money et Celtiis Cash, le logo devra couvrir le placeholder réservé
 * à ça entièrement. Mais j'ai constaté qu'il y a actuellement des
 * espaces vides autour du logo à l'intérieur… supprime ces espaces-là
 * et que le logo couvre entièrement le placeholder. » Pour ces deux
 * logos-carres (fond de marque plein), l'image EST le badge : elle
 * occupe les 20 px de hauteur du badge, sans pastille blanche, sans
 * marge intérieure ni bordure (mode « fill »). Les règles Task 113
 * restent respectées : même hauteur de badge (20 px), même ligne,
 * mêmes coins arrondis 4 px que les autres — les cinq autres marques
 * (wordmarks sur fond transparent : Moov Money, Wave, Orange Money,
 * Visa, MasterCard) restent sur la pastille blanche.
 *
 * HABILLAGE (hauteur de rangée UNIFORME 20 px partout — Task 113 :
 * TOUTES les marques sur la même ligne) : wordmarks sur pastille
 * blanche (logo 14 px centré, padding 3/2 px, coins 4 px, fine bordure
 * neutre) ; MTN MoMo et Celtiis Cash en couverture totale du badge
 * (Task 114).
 *
 * TASK 115 (instruction propriétaire) — NOM DE CELTIIS CASH LISIBLE :
 * « sur le logo de CeltisCash, le nom doit être en blanc pour être
 * lisible ». Dans le logo officiel le nom « celtiis » est DÉJÀ blanc
 * pur ; ce qui le rendait illisible, c'est sa taille : il n'occupe que
 * le quart de la hauteur du carré, donc 4,7 px dans un badge de 20 px
 * (il devenait un flou bleuté). Le fichier celtiis-cash.png est
 * refait en badge PAYSAGE de même hauteur (20 px) et de mêmes coins
 * (4 px) : la zone du nom du logo officiel (nom blanc + les deux
 * feuilles vertes) sur le bleu de la marque — le nom y est deux fois
 * plus grand (9 px de haut), en blanc et légèrement épaissi. Même ligne
 * et même hauteur que les six autres logos (règles Task 113 et Task 114
 * conservées).
 *
 * TASK 116 (instruction propriétaire) — NOM BLANC ET CONTENU CENTRÉ :
 * « sur le logo de CeltisCash, le nom doit être en blanc pour être
 * lisible… ce texte Celtis a débordé vers le haut, c'est pas bien. Il
 * faut que ce soit centré à l'intérieur. Le contenu du logo doit être
 * centré à l'intérieur du logo. Ça doit être centré verticalement et
 * centré horizontalement à l'intérieur du logo. »
 *  - NOUVELLE ADRESSE DE FICHIER (celtiis-cash-v2.png). Les fichiers
 *    de /assets sont mis en cache 7 jours par les navigateurs
 *    (vercel.json) : après le changement de forme du badge (Task 115),
 *    un visiteur pouvait encore voir l'ANCIENNE image en cache — un logo
 *    carré au nom sombre, recadré dans le badge paysage : lettres
 *    sombres et contenu rejeté vers le haut. Avec une adresse inédite,
 *    le navigateur charge forcément le nouveau fichier.
 *  - CONTENU CENTRÉ : le badge garde exactement la même taille (46 × 20
 *    px) et la même position ; le groupe « nom blanc + feuilles » est
 *    légèrement plus petit (92 %) et centré — le nom est à égale
 *    distance des bords gauche et droit, et les feuilles gardent une
 *    marge de 1,8 px en haut et en bas du badge (elles en touchaient
 *    les bords).
 */

/* Dimension naturelle de chaque logo (fichier sous /public) et mode
   d'habillage : fill = le logo remplit tout le badge (TASK 114, logos
   à fond de marque plein). */
const PAYMENT_LOGO_SOURCES = [
  { src: "/assets/logos/mtn-momo.png", alt: "MTN MoMo", iw: 153, ih: 153, fill: true },
  { src: "/assets/logos/moov-money.png", alt: "Moov Money", iw: 325, ih: 150 },
  { src: "/assets/logos/wave.png", alt: "Wave", iw: 230, ih: 101 },
  { src: "/assets/logos/orange-money.png", alt: "Orange Money", iw: 430, ih: 115 },
  /* TASK 115 : badge paysage 46 × 20 px (fichier 480 × 210) — nom lisible.
     TASK 116 : nouvelle adresse de fichier (cache des navigateurs) et
     contenu centré (scripts/celtiis-wordmark-v2.py). */
  { src: "/assets/logos/celtiis-cash-v2.png", alt: "Celtiis Cash", iw: 480, ih: 210, fill: true },
] as const;

const LOGO_HEIGHT = 14;
/* Hauteur commune de TOUS les badges (Task 113 : même hauteur) :
   14 px de logo + 2 × 2 px d'espacement + 2 × 1 px de bordure. */
const BADGE_HEIGHT = 20;

/** Badge d'un logo officiel. TASK 114 : MTN MoMo et Celtiis Cash
 *  (mode fill) COUVRENT tout le badge — l'image tient toute la place,
 *  sans pastille ni marge (seul un filet de 1 px, posé PAR-DESSUS
 *  l'image, rappelle la bordure des autres badges : classe
 *  .logo-badge-fill dans globals.css). Les autres marques restent sur
 *  la pastille blanche (Task 113). */
function LogoBadge({
  src,
  alt,
  iw,
  ih,
  fill = false,
}: {
  src: string;
  alt: string;
  iw: number;
  ih: number;
  fill?: boolean;
}) {
  if (fill) {
    const w = Math.round((iw * BADGE_HEIGHT) / ih);
    return (
      <span
        role="img"
        aria-label={alt}
        className="logo-badge-fill relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[4px]"
        style={{ width: w, height: BADGE_HEIGHT }}
      >
        <img
          src={src}
          alt=""
          width={w}
          height={BADGE_HEIGHT}
          aria-hidden="true"
          /* TASK 132 (légereté) : badges en bas de page (carte tarif +
             pied) — chargement DIFFÉRÉ à l'approche du scroll au lieu
             de la priorité eager par défaut des <img> sans attribut :
             ~80 Ko de logos par jeu ne concurrencent plus le rendu
             initial (hero, styles, scripts). Fichiers locaux minuscules
             → apparition instantanée à l'arrivée. */
          loading="lazy"
          decoding="async"
          className="block h-full w-full max-w-none object-cover"
        />
      </span>
    );
  }
  const w = Math.round((iw * LOGO_HEIGHT) / ih);
  return (
    <span
      role="img"
      aria-label={alt}
      className="inline-flex shrink-0 items-center justify-center rounded-[4px] bg-white px-[3px] py-[2px]"
      style={{ border: "1px solid rgba(0, 0, 0, 0.12)" }}
    >
      <img
        src={src}
        alt=""
        width={w}
        height={LOGO_HEIGHT}
        aria-hidden="true"
        /* TASK 132 (légereté) — cf. mode fill ci-dessus. */
        loading="lazy"
        decoding="async"
      />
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
