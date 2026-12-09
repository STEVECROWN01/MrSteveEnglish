import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  /* RENOMMAGE contact → inscription (instruction propriétaire) :
     l'ancienne route /contact était INDEXÉE (sitemap, Google Search
     Console) et partagée (WhatsApp, réseaux, anciennes campagnes) —
     redirection 308 PERMANENTE vers /inscription pour transférer le
     signal SEO sans perte. Les anciens liens …/#/contact sont aussi
     traduits par le script inline de layout.tsx. */
  /* RENOMMAGE /pre-lancement → /pre-launch (instruction propriétaire
     2026-10-19 : le nom de l'offre et de sa landing est « Pre-launch »,
     en anglais — « Pré-lancement » uniquement toléré dans le
     copywriting) : l'ancienne route avait déjà été déployée et put
     être partagée — redirection 308 PERMANENTE pour préserver les
     liens existants et le référencement naissant. */
  async redirects() {
    return [
      {
        source: "/contact",
        destination: "/inscription",
        permanent: true,
      },
      {
        source: "/pre-lancement",
        destination: "/pre-launch",
        permanent: true,
      },
      /* TASK 107 (instruction propriétaire : « une page de vente
         vraiment structurée ») : les pages /programme, /a-propos,
         /resultats et l'alias /offres sont SUPPRIMÉES du projet —
         redirections 308 PERMANENTES vers l'accueil (la page de vente
         porte désormais tout le contenu : méthode, transformation,
         témoignages, offre, garantie, FAQ) pour préserver les liens
         partagés (WhatsApp, réseaux, anciennes campagnes) et le
         référencement Google acquis. Les anciens hashs …/#/programme…
         sont également traduits vers l'accueil par le script inline de
         layout.tsx. */
      {
        source: "/programme",
        destination: "/",
        permanent: true,
      },
      {
        source: "/a-propos",
        destination: "/",
        permanent: true,
      },
      {
        source: "/resultats",
        destination: "/",
        permanent: true,
      },
      {
        source: "/offres",
        destination: "/",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
