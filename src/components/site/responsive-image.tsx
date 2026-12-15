"use client";

import { Fragment } from "react";
import { cn } from "@/lib/utils";
import variants from "@/lib/image-variants.json";

/**
 * Image responsive « pipeline statique » (perf, instruction propriétaire) :
 * l'optimiseur Next est contourné (aucun double encodage — leçon hero) au
 * profit de variantes de largeur pré-générées par scripts/gen_responsive.js
 * (sharp, lanczos3, WebP q90). Le navigateur ne télécharge que la largeur
 * dont il a réellement besoin (mobile ≈ 4 à 10× plus léger).
 *
 * — fill : positionné en absolu pour couvrir son conteneur (comportement
 *   next/image fill + object-cover posé via className).
 * — width/height : flux naturel (l'attribut ratio réserve la place, zéro CLS).
 * — priority : eager + fetchpriority high (hero uniquement).
 *
 * Le manifest (src/lib/image-variants.json) fournit la largeur naturelle
 * et les variantes existantes pour chaque asset.
 *
 * TASK 125 (instruction propriétaire : « les images doivent s'afficher très
 * rapidement […] elles sont très très nettes ») : FORMAT AVIF. Chaque image
 * est maintenant une balise <picture> : le navigateur qui sait lire l'AVIF
 * (Chrome, Edge, Firefox, Safari 16.4 et plus) prend une variante AVIF —
 * même définition, 25 à 40 % plus légère que le WebP actuel, avec un léger
 * renforcement de netteté mesuré (contours plus courts, aucune amplification
 * du bruit) ; les autres continuent de charger les variantes WebP, qui ne
 * changent pas. Les largeurs AVIF (clé « avif » du manifeste) ne dépassent
 * jamais la largeur naturelle : un agrandissement stocké n'apporte aucun
 * détail et alourdit le fichier.
 *
 * La balise <picture> est posée en « display: contents » : elle ne crée
 * aucune boîte, le positionnement (image de fond absolue, flux, grilles)
 * est strictement celui d'avant.
 */

type Entry = { natural: [number, number]; variants: number[]; avif?: number[] };
/* TASK 132 (nettoyage typage) : le manifeste JSON infère « natural:
   number[] » — la conversion directe vers le tuple [number, number]
   est rejetée par TS (TS2352, erreur baseline). Le double cast
   documenté est SÛR : le fichier est généré par scripts/
   gen_responsive.js, toujours « [largeur, hauteur] ». */
const MANIFEST = variants as unknown as Record<string, Entry>;

/* Variante pré-générée « nom-<largeur>.<format> » : le nom de variante
   remplace l'extension d'origine. */
function candidat(src: string, largeur: number, format: "webp" | "avif"): string {
  return `${src.replace(/\.(webp|png|jpe?g)$/i, `-${largeur}.${format}`)} ${largeur}w`;
}

function srcSet(src: string, entry: Entry | undefined, format: "webp" | "avif"): string | undefined {
  if (!entry) return undefined;
  if (format === "avif") {
    return entry.avif && entry.avif.length > 0 ? entry.avif.map((w) => candidat(src, w, "avif")).join(", ") : undefined;
  }
  // srcset WebP : variantes pré-générées + l'original comme candidat le plus large.
  // Task 69 (prelaunch) : les variantes des sources PNG sont de VRAIES
  // conversions WebP générées par script (Lanczos, q90) — le nom de variante
  // remplace l'extension d'origine par « -<largeur>.webp ». L'original ne
  // reste candidat QUE si sa largeur diffère de la plus large variante :
  // sinon la variante WebP de même largeur suffit et le PNG lourd
  // (ex. 2 Mo) n'est jamais téléchargé par les navigateurs modernes
  // (il reste le repli `src` des navigateurs sans WebP).
  if (entry.variants.length === 0) return undefined;
  const candidats = entry.variants.map((w) => candidat(src, w, "webp"));
  if (entry.variants[entry.variants.length - 1] !== entry.natural[0]) {
    candidats.push(`${src} ${entry.natural[0]}w`);
  }
  return candidats.join(", ");
}

/* Cadrage de remplacement d'une image (fond portrait dédié au mobile de la
   page pre-launch) : choisi par requête média, AVIF puis WebP, avant
 * l'image principale. */
type Cadrage = { media: string; src: string; sizes: string };

export function ResponsiveImage({
  src,
  alt,
  sizes,
  fill = false,
  width,
  height,
  priority = false,
  className,
  fetchPriority,
  cadrages,
  ...rest
}: {
  src: string;
  alt: string;
  sizes?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  priority?: boolean;
  className?: string;
  /* Task 93 : déclaré explicitement — passé par le hero mobile
   * (loading reste lazy, la priorité de téléchargement est haute) ;
   * corrige au passage l'erreur TS2339 baseline de ce fichier. */
  fetchPriority?: "high" | "auto" | "low" | undefined;
  cadrages?: Cadrage[];
} & Omit<React.ComponentPropsWithoutRef<"img">, "src" | "alt" | "sizes" | "width" | "height" | "fetchPriority">) {
  const entry = MANIFEST[src];
  const avif = srcSet(src, entry, "avif");

  return (
    <picture className="contents">
      {cadrages?.map((cadrage) => {
        const entryCadrage = MANIFEST[cadrage.src];
        if (!entryCadrage) return null;
        return (
          <Fragment key={`${cadrage.media} ${cadrage.src}`}>
            {srcSet(cadrage.src, entryCadrage, "avif") ? (
              <source
                media={cadrage.media}
                type="image/avif"
                srcSet={srcSet(cadrage.src, entryCadrage, "avif")}
                sizes={cadrage.sizes}
              />
            ) : null}
            <source
              media={cadrage.media}
              type="image/webp"
              srcSet={srcSet(cadrage.src, entryCadrage, "webp")}
              sizes={cadrage.sizes}
            />
          </Fragment>
        );
      })}
      {avif ? <source type="image/avif" srcSet={avif} sizes={sizes} /> : null}
      <img
        src={src}
        alt={alt}
        sizes={sizes}
        srcSet={srcSet(src, entry, "webp")}
        {...(fill
          ? {
              className: cn("absolute inset-0 h-full w-full", className),
            }
          : {
              width,
              height,
              className,
            })}
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : (fetchPriority as never)}
        draggable={false}
        {...rest}
      />
    </picture>
  );
}
