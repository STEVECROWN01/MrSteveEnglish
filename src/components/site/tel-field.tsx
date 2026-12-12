"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
  formaterLocal,
  indicatifDuPays,
  sanitiserWhatsApp,
} from "@/lib/indicateurs-tel";
import { PAYS_VILLES, flagUrl, normaliser } from "@/lib/pays-villes";

/**
 * CHAMP « NUMÉRO DE TÉLÉPHONE » AVEC SÉLECTION DU PAYS EN PRÉFIXE
 * (Task 72 — instruction propriétaire : « un troisième champ pour le
 * numéro de téléphone avec pour préfix sélection de pays comme dans
 * le formulaire du programme » — page Bienvenue du Pre-launch).
 *
 * MÊME mécanique que le formulaire d'inscription (Tasks 39/49) :
 * • le pays se choisit dans une dropliste de TOUS les pays, chaque
 *   entrée avec son DRAPEAU (flagcdn) et une RECHERCHE (liste longue,
 *   insensible aux accents) — ici la dropliste est COMPACTE (elle
 *   occupe la zone de préfixe du champ, à gauche du numéro) ;
 * • l'indicatif international (+229, +225, +237…) est déduit du pays
 *   choisi et affiché comme PRÉFIXE — le client ne saisit que son
 *   numéro local ;
 * • le SYSTÈME empêche la saisie d'un indicatif (chiffres uniquement,
 *   « + »/« 00 »/indicatif retapés retirés en direct par
 *   sanitiserWhatsApp — ajustement Task 49-bis) ;
 * • le placeholder COMME le numéro affiché S'ADAPTENT au format du
 *   pays choisi (Task 49-ter) : « Ex. : 01 96 12 34 56 » (Bénin),
 *   « Ex. : 690 12 34 56 » (Cameroun)…, espacement progressif du
 *   numéro pendant la frappe ;
 * • le DRAPEAU figure dans le bouton de préfixe : contrairement au
 *   formulaire (où le champ « Pays » juste au-dessus montre déjà le
 *   drapeau, Task 49-ter l'y avait retiré du champ WhatsApp), la
 *   sélection du pays se fait ICI, dans ce champ lui-même — le
 *   drapeau y est donc nécessaire à la reconnaissance.
 *
 * TASK 75 (instructions propriétaire) : la mention « SANS Indicatif »
 * sous le champ est SUPPRIMÉE ; le bouton de préfixe est ÉLARGI
 * (7rem → 8.75rem) — à 1rem de police, l'indicatif « +229 » était
 * rogné en « +… » par le truncate du conteneur trop étroit.
 *
 * TASK 76 (instruction propriétaire) : le pays est OBLIGATOIRE avant
 * la saisie — tant qu'aucun pays n'est sélectionné, le champ du
 * numéro est VERROUILLÉ (disabled, estompé) ; un clic dessus ouvre
 * la dropliste des pays, et le choix d'un pays y ramène le focus
 * pour saisir directement le numéro.
 *
 * TASK 121 (instruction propriétaire) : (a) le LABEL du champ passe
 * de « Numéro de téléphone » à « Numéro WhatsApp » — c'est le numéro
 * WhatsApp de la personne qui est voulu (même libellé que le champ
 * WhatsApp du formulaire d'inscription) ; SEUL le formulaire change :
 * sur le REÇU PDF, la ligne reste « Numéro de téléphone »
 * (instruction explicite). (b) la roulette de la souris fait
 * DÉFILER LA DROPLISTE quand le curseur est dessus — data-lenis-prevent
 * posé sur la liste (Lenis, monté sur toutes les pages, interceptait
 * la molette et faisait défiler la PAGE derrière ; l'attribut est la
 * sortie officielle de Lenis pour les conteneurs défilables imbriqués)
 * ; overscroll-contain garde le bornage aux extrémités de la liste.
 *
 * TASK 122 (instruction propriétaire) : « ça ne doit pas être deux
 * champs séparés… ça doit être un champ UNIQUE, séparé simplement par
 * un trait vertical, pas par un espace, comme sur les plateformes
 * professionnelles » — le sélecteur de pays et le numéro vivent
 * désormais dans UNE SEULE BOÎTE .form-input (un seul cadre, un seul
 * fond) : à gauche le segment PAYS (drapeau + indicatif), un TRAIT
 * VERTICAL le sépare du segment NUMÉRO à droite — plus aucun espace
 * entre les deux. L'ICÔNE FLÈCHE du sélecteur est SUPPRIMée (« dans
 * ce cas il n'y aura plus d'icône flèche ») ; l'affordance du segment
 * pays est le DRAPEAU (icône globe discrète tant qu'aucun pays n'est
 * choisi). Le VERROU Task 76 est conservé : impossible de saisir le
 * numéro tant qu'aucun pays n'est sélectionné — et le placeholder
 * dictate « Sélectionne ton pays pour saisir ton numéro WhatsApp ».
 *
 * TASK 123 (instruction propriétaire) : « le drapeau du pays doit
 * être DERRIÈRE le code pays et NON devant » — dans le segment pays,
 * l'indicatif vient en premier et le drapeau le SUIT (« +229 🇧🇯 »).
 * (La longueur du champ est traitée côté bienvenue-page.tsx :
 * formulaire porté à 42 rem, la zone de saisie du numéro s'allonge
 * d'autant.)
 *
 * Le style reproduit EXACTEMENT celui des champs du formulaire
 * (.form-label / .form-input / .form-error) et du panneau dropliste
 * de ListboxField (pays-ville-fields.tsx) — fermeture au clic
 * extérieur et à Échap, panneau accessible (role listbox/option,
 * aria-expanded).
 */
export function TelField({
  id,
  /** code ISO du pays sélectionné (ex. "bj") */
  pays,
  /** numéro local SANITISÉ (chiffres uniquement) — l'affichage est formaté */
  tel,
  onPaysChange,
  onTelChange,
  onBlur,
  error,
}: {
  id: string;
  pays: string;
  tel: string;
  onPaysChange: (codePays: string) => void;
  onTelChange: (numero: string) => void;
  /** notifie le parent que le champ a été touché (affichage de
   *  l'erreur après blur uniquement — même convention que le
   *  formulaire d'inscription) */
  onBlur?: () => void;
  error?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  /* TASK 76 : référence du champ numéro — pour y ramener le focus
     dès qu'un pays est sélectionné (le champ se déverrouille à cet
     instant précis). */
  const inputRef = useRef<HTMLInputElement>(null);

  /* Infos d'indicatif du pays sélectionné (null si code inconnu). */
  const paysObj = useMemo(
    () => PAYS_VILLES.find((p) => p.code === pays.trim()),
    [pays],
  );
  const info = useMemo(
    () => (paysObj ? indicatifDuPays(paysObj.nom) : null),
    [paysObj],
  );

  /* Recherche insensible aux accents (même mécanique que le
     formulaire — ~196 pays à filtrer). */
  const filtered = useMemo(() => {
    const q = normaliser(query);
    if (!q) return PAYS_VILLES;
    return PAYS_VILLES.filter((p) => normaliser(p.nom).includes(q));
  }, [query]);

  /* Fermeture : clic extérieur + Échap (même mécanique que
     ListboxField) — la recherche est réinitialisée à la fermeture
     (pas dans un effet : pas de rendu en cascade). */
  const fermer = () => {
    setOpen(false);
    setQuery("");
  };
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        fermer();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") fermer();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  /* Focus sur la recherche à l'ouverture. */
  useEffect(() => {
    if (open) {
      const t = setTimeout(() => searchRef.current?.focus(), 30);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [open]);

  /* L'option choisie reste visible à l'ouverture du panneau. */
  useEffect(() => {
    if (open) {
      rootRef.current
        ?.querySelector('[data-selected="true"]')
        ?.scrollIntoView({ block: "center" });
    }
  }, [open]);

  /* Affichage adapté au format du pays (l'état reste au format
     machine — chiffres —, le champ AFFICHE le numéro espacé). */
  const affiche = info ? formaterLocal(tel, info.groupes) : tel;
  const errId = `err-${id}`;
  const buttonId = `${id}-pays`;

  return (
    <div ref={rootRef} className="relative">
      <label htmlFor={id} className="form-label">
        {/* TASK 121 (instruction propriétaire) : « ce n'est pas juste
            simple numéro de téléphone, mais plutôt numéro WhatsApp…
            c'est le numéro WhatsApp de la personne que nous voulons.
            Et c'est ça qui sera sur le reçu. Sur le reçu on ne change
            pas » — même libellé que le champ WhatsApp du formulaire
            d'inscription (whatsapp-field.tsx) ; le reçu PDF garde lui
            sa ligne « Numéro de téléphone » (receipt.ts inchangé). */}
        Numéro WhatsApp{" "}
        <span aria-hidden="true" className="font-semibold text-red-button">
          *
        </span>
      </label>
      <div
        className={cn(
          /* TASK 122 : champ UNIQUE — un seul cadre .form-input porte
             le segment pays + le segment numéro, séparés par le trait
             vertical (border-r) du segment pays ; plus AUCUN espace
             (gap-0) entre les deux. */
          "form-input mt-2 flex items-stretch gap-0 overflow-hidden p-0",
          "focus-within:border-white focus-within:bg-white/10",
          open && "border-white bg-white/10",
          !open && error && "border-red-button",
        )}
      >
        {/* — SEGMENT PAYS (à gauche) : indicatif + drapeau — TASK 122 :
            PLUS D'ICÔNE FLÈCHE (« il n'y aura plus d'icône flèche ») —
            le drapeau est l'affordance (icône globe tant qu'aucun pays
            n'est choisi) ; le clic ouvre la dropliste des pays.
            TASK 123 (instruction propriétaire) : « concernant la zone de
            sélection du pays, le drapeau du pays doit être DERRIÈRE le
            code pays et NON devant » — l'indicatif s'affiche D'ABORD
            (« +229 »), le drapeau juste APRÈS lui (« +229 🇧🇯 », et non
            « 🇧🇯 +229 ») ; la paire reste centrée dans le segment. — */}
        <button
          type="button"
          id={buttonId}
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={open ? `${id}-listbox` : undefined}
          aria-label="Pays de ton numéro"
          onClick={() => {
            if (open) {
              fermer();
            } else {
              setOpen(true);
            }
          }}
          className="flex w-[5.5rem] shrink-0 cursor-pointer items-center justify-center gap-1.5 border-r border-white/25 bg-transparent pl-2 pr-2 focus:outline-none sm:w-[6rem]"
        >
          {info ? (
            <span className="min-w-0 shrink-0 truncate font-[550] tabular-nums tracking-wide text-white/85">
              {info.affiche}
            </span>
          ) : null}
          {paysObj ? (
            <img
              src={flagUrl(paysObj.code)}
              srcSet={`${flagUrl(paysObj.code, 80)} 2x`}
              alt=""
              loading="lazy"
              decoding="async"
              width={24}
              height={16}
              className="h-4 w-6 shrink-0 rounded-[2px] object-cover ring-1 ring-white/25"
            />
          ) : (
            /* TASK 122 : globe discret — le repère visuel du segment
               pays tant qu'aucun pays n'est sélectionné (pas une
               flèche : le propriétaire vient justement de les
               bannir). */
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-[1.15rem] w-[1.15rem] shrink-0 text-white/50"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18" />
              <path d="M12 3a15 15 0 0 1 4 9 15 15 0 0 1-4 9 15 15 0 0 1-4-9 15 15 0 0 1 4-9z" />
            </svg>
          )}
        </button>

        {/* — SEGMENT NUMÉRO (à droite du trait vertical) —
            TASK 76 (instruction propriétaire) : le pays doit être
            sélectionné AVANT la saisie — le champ est VERROUILLÉ tant
            qu'aucun pays n'est choisi (disabled + pointer-events-none :
            le clic remonte au conteneur et ouvre la dropliste des
            pays, au lieu d'être absorbé par le champ inactif).
            TASK 122 (instruction propriétaire) : le placeholder dictate
            « Sélectionne ton pays pour saisir ton numéro WhatsApp ». — */}
        <div
          className={cn(
            "relative min-w-0 flex-1",
            /* Segment verrouillé : le clic ouvre la dropliste des
               pays — curseur main pour le signaler (le champ lui-même
               est en pointer-events: none). */
            !info && "cursor-pointer",
          )}
          onClick={
            info
              ? undefined
              : () => {
                  setOpen(true);
                }
          }
        >
          <input
            ref={inputRef}
            id={id}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            value={affiche}
            onChange={(e) =>
              onTelChange(
                info
                  ? sanitiserWhatsApp(info, e.target.value)
                  : e.target.value.replace(/\D+/g, ""),
              )
            }
            onBlur={onBlur}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errId : undefined}
            disabled={!info}
            placeholder={
              info
                ? `Ex. : ${info.exemple}`
                : "Sélectionne ton pays pour saisir ton numéro WhatsApp"
            }
            style={info ? undefined : { pointerEvents: "none" }}
            className={cn(
              "h-full w-full min-w-0 cursor-text border-0 bg-transparent px-3 text-white caret-white outline-none placeholder:text-white/40",
              !info && "cursor-not-allowed",
              error && "text-white",
            )}
          />
        </div>
      </div>

      {/* Panneau dropliste des pays — MÊME style que le formulaire
          (ListboxField) : recherche, drapeaux, option sélectionnée
          cochée en rouge. Positionné sous le bouton de préfixe. */}
      {open ? (
        <div
          data-panel=""
          className="absolute left-0 top-full z-[70] mt-2 w-[18rem] max-w-[calc(100vw-3rem)] overflow-hidden rounded-[8px] border border-white/25 bg-[#15151a] shadow-[0_18px_50px_rgba(0,0,0,0.6)]"
        >
          <div className="border-b border-white/15 p-2">
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tape le nom de ton pays…"
              aria-label="Tape le nom de ton pays"
              /* Task 60 (retour propriétaire — tracking) : le
                 libellé ne contient PAS le mot « Rechercher » — le
                 pixel Meta infère un événement « Search » sur les
                 champs dont l'id/placeholder/label matche un motif
                 de recherche. */
              className="w-full rounded-[6px] border border-white/20 bg-white/[0.07] px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-white focus:outline-none"
            />
          </div>
          {/* TASK 121 (instruction propriétaire) : « lorsqu'on positionne
              le curseur dans le dropdown… on doit pouvoir être capable de
              scroller avec la roulette de la souris » — data-lenis-prevent
              posé sur la liste défilable : Lenis (SmoothScroll, Task 92)
              ignore alors les événements wheel venus de l'intérieur et la
              liste défile nativement (plus la page derrière) ;
              overscroll-contain borne le défilement aux extrémités. */}
          <div
            id={`${id}-listbox`}
            role="listbox"
            aria-label="Pays de ton numéro"
            data-lenis-prevent=""
            className="max-h-64 overflow-y-auto overscroll-contain py-1"
          >
            {filtered.length === 0 ? (
              <p className="px-3 py-3 text-sm text-white/50">
                Aucun pays ne correspond à ta saisie.
              </p>
            ) : (
              filtered.map((p) => {
                const isSel = p.code === pays.trim();
                const ind = indicatifDuPays(p.nom);
                return (
                  <button
                    key={p.code}
                    type="button"
                    role="option"
                    aria-selected={isSel}
                    data-selected={isSel || undefined}
                    onClick={() => {
                      /* Changer de pays RÉINITIALISE la saisie du
                         numéro — MÊME convention que le formulaire
                         d'inscription (l'indicatif change : le numéro
                         local d'un autre format n'a plus de sens). */
                      onPaysChange(p.code);
                      onTelChange("");
                      fermer();
                      /* TASK 76 : le champ du numéro vient de se
                         déverrouiller — on y ramène le client pour
                         qu'il saisisse directement son numéro (après
                         le rendu qui retire le disabled). */
                      requestAnimationFrame(() => {
                        inputRef.current?.focus();
                      });
                    }}
                    className={cn(
                      "flex w-full items-center gap-3 px-3 py-2.5 text-left text-[0.95rem] transition-colors",
                      isSel
                        ? "bg-white/[0.14] text-white"
                        : "text-white/85 hover:bg-white/[0.08] hover:text-white",
                    )}
                  >
                    <img
                      src={flagUrl(p.code)}
                      srcSet={`${flagUrl(p.code, 80)} 2x`}
                      alt={p.nom}
                      loading="lazy"
                      decoding="async"
                      width={24}
                      height={16}
                      className="h-4 w-6 shrink-0 rounded-[2px] object-cover ring-1 ring-white/25"
                    />
                    <span className="min-w-0 flex-1 truncate">{p.nom}</span>
                    {ind ? (
                      <span className="shrink-0 tabular-nums text-white/50">
                        {ind.affiche}
                      </span>
                    ) : null}
                    {isSel ? (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        className="ml-1 h-4 w-4 shrink-0 text-red-button"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 8.5l3.5 3.5L13 5" />
                      </svg>
                    ) : null}
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : null}

      {error ? (
        <p id={errId} role="alert" className="form-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
