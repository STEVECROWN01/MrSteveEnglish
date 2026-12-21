import type { Metadata, Viewport } from "next";
import { Fraunces, Public_Sans } from "next/font/google";
import { META_PIXEL_ID, META_PIXEL_ID_PRELAUNCH } from "@/lib/meta-pixel";
import { MetaPixelPageView } from "@/components/site/meta-pixel-pageview";
import "./globals.css";

/**
 * Polices verrouillées (DA §6) : Fraunces (display, variable, italiques
 * incluses pour les citations témoignage) + Public Sans (texte/UI).
 * font-display: swap + sous-ensemble latin (DA §17 Performance).
 */
const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const publicSans = Public_Sans({
  subsets: ["latin"],
  variable: "--font-public-sans",
  display: "swap",
});

/* URL canonique de production (Task 33 — SEO) : fixée en dur pour que
   les balises OG/Twitter et le canonical pointent TOUJOURS vers le
   domaine public — l'ancien repli VERCEL_URL générait des URLs de
   déploiement (mrsteveenglish-2j3enoeuq-…) qui changeaient à chaque
   mise en ligne. */
const SITE_URL = "https://mrsteveenglish.vercel.app";

/* (Task 48) Les métadonnées ICI ne servent plus que de VALEURS PAR
   DÉFAUT : chaque page (app/<route>/page.tsx) exporte ses propres title /
   description / canonical / openGraph — c'est la base du référencement
   multi-pages. */
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? SITE_URL,
  ),
  title:
    "Coach d'anglais en ligne pour francophones — Stevens AKPOVI",
  description:
    "Programme « De Comprendre à Parler™ » — 03 mois de coaching d'anglais personnalisé, 70 000 FCFA, paiement unique. Parle anglais avec confiance, en t'exprimant vraiment, dès la première séance.",
  /* Task 57 (retour propriétaire) : le site n'avait qu'un SVG — les
     aperçus de liens (YouTube, Google, etc.) ne supportent PAS les
     favicons SVG. On sert désormais ICO + PNG EN PLUS du SVG :
     /favicon.ico (service favicon de Google/YouTube), PNG 16/32
     (onglets navigateur) et apple-touch-icon 180 (iOS). */
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [
      {
        url: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  openGraph: {
    title: "Stevens AKPOVI — Coach d'anglais",
    /* TASK 102 : alignée sur la nouvelle promesse du hero (instruction
       propriétaire) — miroir de la description par défaut de l'accueil. */
    description:
      "En 03 mois chrono, je transforme ton anglais débutant en anglais que tu oses vraiment parler avec confiance.",
    type: "website",
    locale: "fr_FR",
    siteName: "Stevens AKPOVI",
    images: [
      {
        url: "/assets/OG-SOCIAL-v2.jpg",
        type: "image/jpeg",
        width: 1200,
        height: 1200,
        alt: "En 03 mois chrono, je transforme ton anglais débutant en anglais que tu oses vraiment parler avec confiance.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Stevens AKPOVI — Coach d'anglais",
    description:
      "En 03 mois chrono, je transforme ton anglais débutant en anglais que tu oses vraiment parler avec confiance.",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

/* Données structurées JSON-LD (Task 33 — SEO, enrichi Task 48) :
   Person (le coach, avec sameAs vers ses réseaux officiels) +
   Service (le programme) avec Offer (prix réel, XOF = franc CFA) et
   areaServed = Afrique francophone (cible commerciale déclarée par le
   propriétaire). Aide Google à comprendre QUI vend QUOI, À QUI et À
   COMBIEN — rich snippets potentiels sur les requêtes coach d'anglais. */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Stevens AKPOVI",
      alternateName: "Mr Steve English",
      jobTitle: "Coach d'anglais",
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/assets/POURQUOI-MOI.webp`,
      description:
        "Coach d'anglais en ligne pour francophones — accompagne ceux qui comprennent l'anglais mais n'osent pas le parler.",
      knowsLanguage: ["fr", "en"],
      sameAs: [
        "https://www.facebook.com/Mr.SteveEnglish",
        "https://www.youtube.com/@Mr.SteveEnglish",
      ],
    },
    {
      "@type": "Service",
      "@id": `${SITE_URL}/#service`,
      name: "Programme « De Comprendre à Parler™ »",
      serviceType: "Coaching d'anglais personnalisé en ligne",
      provider: { "@id": `${SITE_URL}/#person` },
      areaServed: [
        "Togo",
        "Bénin",
        "Côte d'Ivoire",
        "Sénégal",
        "Burkina Faso",
        "Mali",
        "Niger",
        "Guinée",
        "Cameroun",
        "Gabon",
        "Congo",
        "République démocratique du Congo",
        "Tchad",
        "Maroc",
        "Algérie",
        "Tunisie",
        "Afrique francophone",
      ].map((name) => ({ "@type": "Country", name })),
      availableLanguage: ["fr", "en"],
      inLanguage: "fr",
      description:
        "03 mois de coaching d'anglais personnalisé en ligne — trois séances de 1h30 par semaine, pour passer de la compréhension à la parole.",
      offers: {
        "@type": "Offer",
        price: "70000",
        priceCurrency: "XOF",
        url: `${SITE_URL}/`,
        description:
          "03 mois de coaching d'anglais personnalisé — paiement unique",
        availability: "https://schema.org/InStock",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        {/* TASK 102 — PERFORMANCE / TRACKING : préconnexion au domaine du
            script Meta Pixel (connect.facebook.net). Le code de base du
            pixel charge fbevents.js en asynchrone depuis ce domaine sur
            TOUTES les pages — sans préconnexion, le navigateur entame la
            négociation TLS seulement quand le script se présente
            (~150-400 ms perdus) ; AVEC elle, la connexion est déjà
            établie en parallèle pendant le rendu : le PageView part plus
            tôt (meilleure fiabilité de mesure du trafic Meta Ads) et ne
            bloque jamais le rendu. PAS d'attribut crossorigin : le
            script est chargé SANS credentials — un preconnect avec
            crossorigin ouvrirait une SECONDE connexion inutile.
            dns-prefetch en repli pour les très vieux navigateurs.
            React 19 remonte automatiquement les <link> de préconnexion
            vers le <head> — le fait de le déclarer dans le <head> du
            RootLayout garantit qu'il précède TOUS les scripts du body. */}
        <link rel="preconnect" href="https://connect.facebook.net" />
        <link rel="dns-prefetch" href="https://connect.facebook.net" />
      </head>
      <body
        className={`${fraunces.variable} ${publicSans.variable} antialiased bg-background text-foreground`}
      >
        {/* Task 48 — COMPATIBILITÉ ANCIENS LIENS #/ (critique) :
            script inline PARSEUR-BLOQUANT, exécuté AVANT le premier
            rendu sur chaque page. Des centaines de liens partagés
            (WhatsApp, réseaux, URL de retour du système de paiement
            configurée par le propriétaire) pointent vers l'ancien
            routage hash : …/#/programme, …/#/bienvenue, …/#/faq,
            …/#/?section=methode… Le site est désormais multi-pages
            (/programme, /a-propos…) : ce script traduit le hash en
            chemin réel via location.replace (sans polluer l'historique
            — le bouton Retour reste fonctionnel). Si la page demandée
            est déjà la bonne, le hash est simplement nettoyé sans
            rechargement. Les ancres internes pures (#inscription du
            sticky sur la page Inscription, #main-content) ne sont PAS
            touchées — elles ne commencent pas par "#/". RENOMMAGE
            contact → inscription : le hash #/contact pointe désormais
            directement vers /inscription (les anciens liens partagés
            fonctionnent toujours). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var h=location.hash||'';if(h.indexOf('#/')!==0)return;var key=h.slice(2).split('?')[0].replace(/\\/+$/,'');var q=h.split('?')[1]||'';var map={'a-propos':'/','resultats':'/','programme':'/','offres':'/','contact':'/inscription','inscription':'/inscription','bienvenue':'/bienvenue','faq':'/?section=faq'};var target;if(key===''){if(!q)return;var sp=new URLSearchParams(q);var s=sp.get('section');if(!s)return;target='/?section='+encodeURIComponent(s);}else{target=map[key];if(!target)return;if(q&&key!=='faq')target+=(target.indexOf('?')>=0?'&':'?')+q;}var tp=target.split('?')[0]||'/';if(location.pathname===tp){history.replaceState(history.state,'',target);return;}location.replace(target);}catch(e){}})();",
          }}
        />
        {/* Task 57 — ATTRIBUTION PUBLICITAIRE (UTM) : si l'URL courante
            contient des paramètres utm_source / utm_medium / utm_campaign /
            utm_content / utm_term (campagnes Meta, YouTube, TikTok…), ils
            sont persistés dans localStorage À CHAQUE page d'entrée — le
            formulaire d'inscription les relèvera à la soumission, même si
            le prospect a navigué entre les pages du site entre-temps. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var sp=new URLSearchParams(location.search);var o={};['source','medium','campaign','content','term'].forEach(function(k){var v=sp.get('utm_'+k);if(v)o[k]=v.slice(0,150);});if(Object.keys(o).length){localStorage.setItem('mse_utm',JSON.stringify(o));}}catch(e){}})();",
          }}
        />
        {/* TASK 132 — PROTECTION DES IMAGES (instruction propriétaire :
            « on fait un clic droit sur l'image, on est capable de
            télécharger l'image ou de le copier… sur mobile, un appui
            long… Je veux que tu prennes cette disposition pour notre
            site, que ce ne soit pas possible… toutes les images du
            site, de toutes les pages »). Script GLOBAL en PHASE DE
            CAPTURE, exécuté avant le premier rendu sur CHAQUE page :
            TOUT menu contextuel (clic droit desktop, appui long
            Android/Chrome → événement contextmenu) visant une <img>,
            une <picture> ou un <canvas> (scènes 3D) est ANNULÉ
            (preventDefault) — les options « Enregistrer l'image
            sous… / Copier l'image / Ouvrir l'image dans un onglet »
            n'apparaissent jamais. Le glisser-déposer d'une image
            (dragstart — vers le bureau, un dossier, la barre
            d'adresse) est annulé de même. SEULES les images sont
            verrouillées : clic droit libre sur le texte et le fond,
            clics gauches et interactions (carrousels, 3D, pile
            d'avatars cliquables du hero) 100 % intacts. Complément
            CSS dans globals.css (-webkit-touch-callout: none — coupe
            la fiche d'appui long iOS Safari). NB honnête : un
            visiteur expert (outils de développement, cache réseau)
            peut toujours extraire un fichier public — aucune
            technologie web ne peut l'empêcher ; les vecteurs NORMAUX
            demandés (clic droit, appui long, glisser) sont fermés. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){function p(t){return !!t&&(t.tagName==='IMG'||t.tagName==='CANVAS'||(t.tagName==='PICTURE'&&!!t.querySelector('img')));}document.addEventListener('contextmenu',function(e){if(p(e.target))e.preventDefault();},true);document.addEventListener('dragstart',function(e){if(p(e.target))e.preventDefault();},true);})();",
          }}
        />
        {/* TASK 88 — META CLICK ID (fbc) — recommandation Events Manager
            (instruction propriétaire 2026-10-22) : « Add fbc to
            ViewContent events » pour améliorer la qualité de
            correspondance (EMQ) de la Conversions API. Le cookie
            _fbc — qui transporte l'identifiant du clic publicitaire
            (fbclid posé par Meta dans l'URL d'arrivée) — n'est
            normalement créé QUE par fbevents.js : si le visiteur
            bloque ce script (adblock, iOS ATT…), le fbc est perdu et
            la conversion ne peut plus être reliée à la pub qui l'a
            générée. Ce script inline, exécuté AVANT le chargement du
            pixel, crée lui-même le cookie au format EXACT de Meta
            (fb.{index}.{timestamp}.{fbclid}, durée 90 jours,
            SameSite=Lax + Secure en production) dès qu'un fbclid est
            présent dans l'URL : le pipeline existant (readCookie dans
            trackPixelWithCAPI → route /api/meta-conversions →
            user_data.fbc) le relaie ensuite automatiquement à Meta
            pour TOUS les événements (ViewContent, Lead,
            InitiateCheckout, Purchase). Idempotent : rechargement de
            la même URL = aucun écrasement ; NOUVEAU clic pub
            (fbclid différent) = mise à jour — même comportement que
            fbevents.js, sans jamais lui confliter. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var sp=new URLSearchParams(location.search);var f=sp.get('fbclid');if(!f)return;var m=document.cookie.match(/(?:^|; )_fbc=([^;]*)/);if(m&&decodeURIComponent(m[1]).split('.')[3]===f)return;document.cookie='_fbc='+encodeURIComponent('fb.1.'+Date.now()+'.'+f)+'; Max-Age=7776000; Path=/; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');}catch(e){}})();",
          }}
        />
        {/* TASK 59 — META PIXEL (instruction propriétaire, Events
            Manager) : code de base OFFICIEL, installé sur TOUTES les
            pages, avec l'identifiant lu depuis la variable
            d'environnement NEXT_PUBLIC_META_PIXEL_ID (repli : valeur
            connue — lib/meta-pixel.ts). Next.js App Router ne permet
            pas d'écrire directement dans <head> ; ce script inline en
            haut du <body> s'exécute AVANT le rendu de la page —
            équivalent fonctionnel d'une installation dans l'en-tête :
            la file d'attente fbq est créée immédiatement (les appels
            suivants sont mis en file même si fbevents.js n'est pas
            encore chargé), puis fbevents.js se charge en asynchrone.
            Les navigations internes <Link> (sans rechargement) sont
            couvertes par <MetaPixelPageView />.

            TASK 127 — VERROU PAR ADRESSE IP (instruction
            propriétaire) : fbevents.js n'est chargé, le pixel
            initialisé et le PageView émis qu'APRÈS l'accord de la
            route /api/tracking-status (IP de l'appareil comparée aux
            variables Vercel TRACKING_EXCLUDED_IP_1 / _2). IP exclue
            → le pixel Meta n'est JAMAIS chargé et AUCUN événement ne
            part du navigateur — PageView, ViewContent, Lead,
            InitiateCheckout, Purchase y compris (verrou identique
            côté serveur dans /api/meta-conversions). Décision en
            cache pour la session (sessionStorage) : une requête par
            session ; erreur réseau → tracking ON pour ne jamais
            pénaliser les visiteurs normaux.
            Événements de conversion : « ViewContent » (programme-page),
            « Lead » + « InitiateCheckout » (inscription-page, déclenchés
            uniquement quand la redirection vers Maketou est confirmée)
            et « Purchase » (bienvenue-page). Chacun part aussi en copie
            SERVEUR via la Conversions API (/api/meta-conversions) avec
            le même event_id — Meta déduplique automatiquement.

            TASK 60 (retour propriétaire) — DEUX VERROUS de tracking :
            1. fbq('set','autoConfigMatching','false',…) : coupe
               l'extraction AUTOMATIQUE des champs du navigateur par
               fbevents.js (« Automatic Advanced Matching ») — aucune
               donnée saisie dans le formulaire (pays, ville, situation,
               objectif…) ne peut plus être collectée/inférée par le
               pixel de sa propre initiative. Notre matching MANUEL est
               préservé : la Conversions API continue d'envoyer email +
               téléphone hachés SHA-256 côté serveur (meta-capi.ts),
               indépendamment de ce réglage.
            2. Le PageView du code de base est SAUTÉ sur /bienvenue
               (page de retour du paiement réussi) ET SUR /thanks
               (TASK 133 — page remerciement des paiements en
               tranches — même convention Task 60 : les visites de
               retour de paiement ne polluent pas les entonnoirs
               Meta du site) :
               cette page (retour du paiement réussi) ne doit émettre
               AUCUN PageView — uniquement l'événement Purchase.

            TASK 90 — PIXEL ROUTE-AWARE (instruction propriétaire :
            « Ceci c'est pour le Pre-launch qu'on va le faire, afin
            de pouvoir tracker aussi les événements sur le pre-launch
            mais particulièrement avec ce pixel ») : le code de base
            initialise LE PIXEL DU TUNNEL de la page chargée — pixel
            PRE-LAUNCH sur /pre-launch et sur le retour paiement
            /bienvenue?offre=prelaunch, pixel principal partout
            ailleurs. Un SEUL pixel est initialisé par chargement :
            tous les événements de la page (PageView, ViewContent,
            InitiateCheckout, Purchase) partent automatiquement sur
            le bon pixel. Les navigations internes <Link> entre les
            deux tunnels sont couvertes par assurerPixel
            (lib/meta-pixel.ts) qui initialise à la demande le pixel
            du tunnel d'arrivée et envoie via trackSingle. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              /* TASK 127 — VERROU PAR ADRESSE IP : la file d'attente
                 fbq est créée immédiatement (code officiel) mais
                 fbevents.js / init / PageView n'ont lieu qu'après la
                 décision de /api/tracking-status. IP exclue → le
                 script Meta n'est pas chargé du tout. window.
                 _mseTrackingReady porte la décision : les fonctions de
                 lib/meta-pixel.ts l'attendent avant TOUT envoi. */
              "!function(f,b,e){if(f.fbq)return;var n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];}(window,document,'script');" +
              /* TASK 129 — EVENT MATCH QUALITY (instruction
                 propriétaire : alertes « Update Recommended » sur
                 PageView/ViewContent/Purchase, paramètres Customer
                 Information trop rares). DEUX ajouts au démarrage :
                 (a) MATCHING AVANCÉ MANUEL du pixel — les PII que le
                 visiteur a DÉJÀ soumises dans le formulaire
                 (mse_inscription) sont passées à fbq init
                 (em/ph/fn/ln) : chaque événement NAVIGATEUR d'un
                 visiteur inscrit porte ces identifiants (fbevents.js
                 les hache lui-même ; Automatic Advanced Matching reste
                 COUPÉ — Task 60 — aucune extraction automatique, nous
                 ne partageons QUE ce que le visiteur nous a donné) ;
                 (b) COPIE SERVEUR du PageView d'ARRIVÉE — le PageView
                 porte désormais un event_id partagé navigateur/
                 serveur et part AUSSI en CAPI (même déduplication que
                 Lead/InitiateCheckout/Purchase) avec les PII de la
                 fiche + external_id → l'EMQ du PageView se mesure sur
                 une copie serveur riche au lieu d'un événement
                 navigateur presque vide. IP exclue (Task 127) : ni
                 init, ni PageView, ni copie serveur. */
              "(function(){var M='" +
              META_PIXEL_ID +
              "',P='" +
              META_PIXEL_ID_PRELAUNCH +
              "';function demarrer(){if(window._mseFb)return;window._mseFb=1;var t=document.createElement('script');t.async=!0;t.src='https://connect.facebook.net/en_US/fbevents.js';var s=document.getElementsByTagName('script')[0];if(s&&s.parentNode){s.parentNode.insertBefore(t,s);}else{document.head.appendChild(t);}var p=location.pathname;var pre=p.indexOf('/pre-launch')===0||(p.indexOf('/bienvenue')===0&&new URLSearchParams(location.search).get('offre')==='prelaunch');var id=pre?P:M;var ud={};try{var d=JSON.parse(localStorage.getItem('mse_inscription')||'{}');if(typeof d.email==='string'&&d.email.trim())ud.em=d.email.trim().toLowerCase();if(typeof d.whatsapp==='string'&&d.whatsapp.trim())ud.ph=String(d.whatsapp).replace(/[^0-9]/g,'');if(typeof d.nom==='string'&&d.nom.trim()){var w=d.nom.trim().split(/\\s+/);ud.fn=w[0].toLowerCase();if(w.length>1)ud.ln=w.slice(1).join(' ').toLowerCase();}}catch(e){}if(Object.keys(ud).length>0){fbq('init',id,ud);}else{fbq('init',id);}fbq('set','autoConfigMatching','false',id);(window._msePx=window._msePx||{})[id]=1;if(p.indexOf('/bienvenue')!==0&&p.indexOf('/thanks')!==0){var vid=null;try{vid=localStorage.getItem('mse_vid');if(!vid||vid.length<8){vid=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():(Date.now()+'-'+Math.random().toString(36).slice(2,12));localStorage.setItem('mse_vid',vid);}}catch(e){}var eid='pv.'+((window.crypto&&crypto.randomUUID)?crypto.randomUUID():(Date.now()+'-'+Math.random().toString(36).slice(2,10)));fbq('trackSingle',id,'PageView',{},{eventID:eid});try{fetch('/api/meta-conversions',{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,body:JSON.stringify({eventName:'PageView',eventId:eid,pixelId:id,eventSourceUrl:location.href,userData:{email:ud.em,phoneE164:ud.ph,firstName:ud.fn,lastName:ud.ln,externalId:vid}})}).catch(function(){});}catch(e){}}}var cache=null;try{cache=sessionStorage.getItem('mse_track_ok');}catch(e){}window._mseTrackingReady=new Promise(function(res){if(cache==='1'){res(true);return;}if(cache==='0'){res(false);return;}fetch('/api/tracking-status',{credentials:'same-origin'}).then(function(r){return r.json();}).then(function(j){var ok=!(j&&j.allowed===false);try{sessionStorage.setItem('mse_track_ok',ok?'1':'0');}catch(e){}res(ok);if(ok)demarrer();}).catch(function(){res(true);demarrer();});});if(cache==='1'){demarrer();}})();",
          }}
        />
        {/* Repli <noscript> officiel du pixel (visiteurs sans
            JavaScript) : image invisible qui enregistre le PageView
            côté Meta — rendu PAGE PAR PAGE via <PixelNoscript />
            (Task 60) : la page Bienvenue ne le rend PAS (aucun
            PageView, même sans JavaScript). */}
        <MetaPixelPageView />
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
