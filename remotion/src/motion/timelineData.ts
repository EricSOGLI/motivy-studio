export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_SEC = 64.0;
export const TOTAL_FRAMES = Math.round(DURATION_SEC * FPS); // 1920 frames

export const sec = (s: number) => Math.round(s * FPS);

export const FPS_60 = 60;
export const WIDTH_16X9 = 1920;
export const HEIGHT_16X9 = 1080;
export const TOTAL_FRAMES_60 = Math.round(DURATION_SEC * FPS_60); // 3840 frames
export const sec60 = (s: number) => Math.round(s * FPS_60);

// Exact scene boundaries synced to the ElevenLabs voiceover silence map
export const SCENES = {
  s1Hook: { start: 0.0, end: 4.55 },
  s2Gabon: { start: 4.55, end: 12.5 },
  s3Imagine: { start: 12.5, end: 21.75 },
  s4Rented: { start: 21.75, end: 32.0 },
  s5Shift: { start: 32.0, end: 37.8 },
  s6Pillars: { start: 37.8, end: 44.35 },
  s7Quote: { start: 44.35, end: 47.65 },
  s8Authority: { start: 47.65, end: 59.35 },
  s9Cta: { start: 59.35, end: 64.0 },
} as const;

export type CaptionChunk = {
  start: number;
  end: number;
  words: string[];
  accentWord?: string;
  tone: "alert" | "neutral" | "emerald" | "gold";
};

// Synchronized caption phrases mapped directly to detected voiceover segments
export const CAPTIONS: CaptionChunk[] = [
  { start: 0.0, end: 1.45, words: ["Ton", "business", "est", "sur", "Facebook", "?"], accentWord: "Facebook", tone: "alert" },
  { start: 1.72, end: 4.35, words: ["Alors", "il", "pourrait", "disparaître", "du", "jour", "au", "lendemain."], accentWord: "disparaître", tone: "alert" },
  { start: 4.68, end: 6.1, words: ["En", "février", "2026,"], accentWord: "2026,", tone: "alert" },
  { start: 6.26, end: 8.42, words: ["le", "Gabon", "a", "connu", "une", "coupure", "des", "réseaux", "sociaux."], accentWord: "coupure", tone: "alert" },
  { start: 8.68, end: 12.3, words: ["Facebook,", "TikTok,", "Instagram", "et", "YouTube", "ont", "été", "concernés."], accentWord: "concernés.", tone: "alert" },
  { start: 12.66, end: 13.3, words: ["Imagine", ":"], accentWord: "Imagine", tone: "neutral" },
  { start: 13.55, end: 16.02, words: ["tu", "as", "passé", "des", "années", "à", "construire", "ta", "communauté,"], accentWord: "communauté,", tone: "neutral" },
  { start: 16.2, end: 18.9, words: ["à", "publier", "tes", "produits,", "à", "fidéliser", "tes", "clients…"], accentWord: "clients…", tone: "neutral" },
  { start: 19.16, end: 20.3, words: ["et", "du", "jour", "au", "lendemain,"], accentWord: "lendemain,", tone: "alert" },
  { start: 20.46, end: 21.55, words: ["tu", "ne", "peux", "plus", "les", "joindre."], accentWord: "joindre.", tone: "alert" },
  { start: 21.88, end: 24.84, words: ["C'est", "le", "risque", "de", "dépendre", "entièrement", "des", "plateformes", "des", "autres."], accentWord: "dépendre", tone: "alert" },
  { start: 25.12, end: 27.6, words: ["Ta", "page", "Facebook,", "ton", "groupe", "WhatsApp", "ou", "ton", "compte", "Instagram"], accentWord: "Facebook,", tone: "alert" },
  { start: 27.61, end: 29.68, words: ["ne", "t'appartiennent", "pas", "réellement."], accentWord: "t'appartiennent", tone: "alert" },
  { start: 29.95, end: 31.85, words: ["Tu", "utilises", "simplement", "leurs", "services."], accentWord: "leurs", tone: "alert" },
  { start: 32.15, end: 32.84, words: ["En", "revanche,"], accentWord: "revanche,", tone: "emerald" },
  { start: 32.98, end: 35.52, words: ["avec", "ton", "propre", "site", "web", "ou", "ta", "propre", "application,"], accentWord: "propre", tone: "emerald" },
  { start: 35.72, end: 37.62, words: ["tu", "construis", "quelque", "chose", "qui", "t'appartient", ":"], accentWord: "t'appartient", tone: "emerald" },
  { start: 37.95, end: 39.2, words: ["Ton", "identité", "numérique."], accentWord: "identité", tone: "emerald" },
  { start: 39.45, end: 40.4, words: ["Ta", "boutique", "en", "ligne."], accentWord: "boutique", tone: "emerald" },
  { start: 40.64, end: 41.5, words: ["Ta", "clientèle."], accentWord: "clientèle.", tone: "emerald" },
  { start: 41.7, end: 42.82, words: ["Ton", "espace", "de", "vente."], accentWord: "vente.", tone: "emerald" },
  { start: 43.04, end: 44.2, words: ["Ton", "indépendance."], accentWord: "indépendance.", tone: "emerald" },
  { start: 44.48, end: 47.42, words: ["Ne", "construis", "pas", "ton", "business", "sur", "un", "terrain", "que", "tu", "ne", "possèdes", "pas."], accentWord: "possèdes", tone: "gold" },
  { start: 47.82, end: 48.96, words: ["Je", "suis", "votre", "partenaire,"], accentWord: "partenaire,", tone: "emerald" },
  { start: 49.06, end: 53.18, words: ["développeur", "Full", "Stack", "spécialisé", "en", "sites", "web", "et", "applications", "mobiles."], accentWord: "Full", tone: "emerald" },
  { start: 53.46, end: 54.2, words: ["Cette", "semaine,"], accentWord: "semaine,", tone: "gold" },
  { start: 54.32, end: 56.85, words: ["j'ouvre", "quelques", "places", "pour", "accompagner", "des", "entrepreneurs", "et", "des", "entreprises"], accentWord: "places", tone: "emerald" },
  { start: 56.86, end: 59.24, words: ["dans", "leur", "transformation", "digitale."], accentWord: "transformation", tone: "emerald" },
  { start: 59.5, end: 60.58, words: ["Commente", "BESOIN"], accentWord: "BESOIN", tone: "gold" },
  { start: 60.68, end: 63.3, words: ["et", "je", "prendrai", "contact", "avec", "toi", "pour", "discuter", "de", "ton", "projet."], accentWord: "projet.", tone: "emerald" },
];

export const PALETTE = {
  bg: "#06080F",
  bgCard: "rgba(15, 21, 35, 0.82)",
  border: "rgba(255, 255, 255, 0.11)",
  text: "#F8FAFC",
  muted: "#94A3B8",
  paper: "#F3EEE3",
  ink: "#141414",
  alert: "#EF4444",
  alertSoft: "rgba(239, 68, 68, 0.18)",
  amber: "#F59E0B",
  gold: "#FBBF24",
  fbBlue: "#1877F2",
  emerald: "#10B981",
  emeraldBright: "#34D399",
  cyan: "#06B6D4",
  indigo: "#6366F1",
} as const;

export const FONT_DISPLAY = '"Montserrat", "Bahnschrift", "Segoe UI", "Arial Black", sans-serif';
export const FONT_UI = '"Inter", "Segoe UI", system-ui, sans-serif';
export const FONT_SERIF = '"Playfair Display", Georgia, serif';
export const FONT_MONO = '"JetBrains Mono", Consolas, monospace';
