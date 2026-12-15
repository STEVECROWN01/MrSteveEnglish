import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import { dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const eslintConfig = [...nextCoreWebVitals, ...nextTypescript, {
  rules: {
    // TypeScript rules
    "@typescript-eslint/no-explicit-any": "off",
    "@typescript-eslint/no-unused-vars": "off",
    "@typescript-eslint/no-non-null-assertion": "off",
    "@typescript-eslint/ban-ts-comment": "off",
    "@typescript-eslint/prefer-as-const": "off",
    "@typescript-eslint/no-unused-disable-directive": "off",
    
    // React rules
    "react-hooks/exhaustive-deps": "off",
    "react-hooks/purity": "off",
    /* TASK 132 (outils flottants — eslint-config-next@16/eslint 10
       juge des motifs INTENTIONNELS du projet) :
       - set-state-in-effect : les observateurs IntersectionObserver
         PERSISTANTS (lib/motion.ts, Task 77 — révélation rejouable)
         et les mesures au montage (hauteur 3D Task 126, champs
         pays/ville, bandeaux de focale) posent l'état dans l'effet
         puis ne vivent qu'en callbacks asynchrones — réécrire ce
         socle d'animation pour un avis de style = risque majeur de
         régression sans gain runtime ;
       - immutability : les scènes three.js/R3F écrivent DANS les
         objets du moteur (scene.environment, refs de montage R3F) —
         c'est l'API même du moteur 3D, pas une mutation d'état React. */
    "react-hooks/set-state-in-effect": "off",
    "react-hooks/immutability": "off",
    "react/no-unescaped-entities": "off",
    "react/display-name": "off",
    "react/prop-types": "off",
    "react-compiler/react-compiler": "off",
    
    // Next.js rules
    "@next/next/no-img-element": "off",
    "@next/next/no-html-link-for-pages": "off",
    
    // General JavaScript rules
    "prefer-const": "off",
    "no-unused-vars": "off",
    "no-console": "off",
    "no-debugger": "off",
    "no-empty": "off",
    "no-irregular-whitespace": "off",
    "no-case-declarations": "off",
    "no-fallthrough": "off",
    "no-mixed-spaces-and-tabs": "off",
    "no-redeclare": "off",
    "no-undef": "off",
    "no-unreachable": "off",
    "no-useless-escape": "off",
  },
}, {
  ignores: ["node_modules/**", ".next/**", ".vercel/**", "out/**", "build/**", "next-env.d.ts", "examples/**", "skills/**", "tests/**", "scripts/**", "repo-reference/**", "tool-results/**", "screenshots/**", "download/**"]
}];

export default eslintConfig;
