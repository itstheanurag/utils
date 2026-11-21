export type CategoryTheme = {
  card: string;
  tile: string;
  shadow: string;
};

const theme = (
  card: string,
  _from: string,
  to: string,
  shadow: string,
): CategoryTheme => ({
  card,
  tile: to,
  shadow,
});

const themes: Record<string, CategoryTheme> = {
  image: theme("#eaf6ee", "#34d399", "#059669", "rgba(5, 150, 105, 0.32)"),
  photo: theme("#fff1e6", "#fb923c", "#ea580c", "rgba(234, 88, 12, 0.3)"),
  video: theme("#f2ecff", "#a78bfa", "#7c3aed", "rgba(124, 58, 237, 0.32)"),
  audio: theme("#eef1ff", "#818cf8", "#4f46e5", "rgba(79, 70, 229, 0.3)"),
  subtitle: theme("#eaf7ff", "#38bdf8", "#0284c7", "rgba(2, 132, 199, 0.28)"),
  pdf: theme("#fdeeee", "#fb7185", "#e11d48", "rgba(225, 29, 72, 0.3)"),
  files: theme("#eef1ff", "#818cf8", "#4f46e5", "rgba(79, 70, 229, 0.3)"),
  docs: theme("#f2f8e8", "#a3e635", "#65a30d", "rgba(101, 163, 13, 0.28)"),
  business: theme("#fff4e5", "#f59e0b", "#b45309", "rgba(180, 83, 9, 0.3)"),
  text: theme("#e9f7f2", "#2dd4bf", "#0d9488", "rgba(13, 148, 136, 0.3)"),
  developer: theme("#eaf1ff", "#60a5fa", "#2563eb", "rgba(37, 99, 235, 0.3)"),
  data: theme("#e9f7f2", "#2dd4bf", "#0d9488", "rgba(13, 148, 136, 0.3)"),
  json: theme("#eaf7ff", "#38bdf8", "#0284c7", "rgba(2, 132, 199, 0.28)"),
  color: theme("#fdf0f6", "#f472b6", "#db2777", "rgba(219, 39, 119, 0.28)"),
  seo: theme("#fff8e6", "#fbbf24", "#d97706", "rgba(217, 119, 6, 0.28)"),
  social: theme("#fff1e6", "#fb923c", "#ea580c", "rgba(234, 88, 12, 0.3)"),
  generator: theme("#f6efff", "#c084fc", "#9333ea", "rgba(147, 51, 234, 0.3)"),
  converter: theme("#e9f7f2", "#2dd4bf", "#0d9488", "rgba(13, 148, 136, 0.3)"),
  calculator: theme("#ecf8ed", "#4ade80", "#16a34a", "rgba(22, 163, 74, 0.28)"),
  finance: theme("#f2f8e8", "#a3e635", "#65a30d", "rgba(101, 163, 13, 0.28)"),
  health: theme("#fdf0f6", "#f472b6", "#db2777", "rgba(219, 39, 119, 0.28)"),
  time: theme("#eaf1ff", "#60a5fa", "#2563eb", "rgba(37, 99, 235, 0.3)"),
  security: theme("#eef1ff", "#818cf8", "#4f46e5", "rgba(79, 70, 229, 0.3)"),
  writing: theme("#fff1e6", "#fb923c", "#ea580c", "rgba(234, 88, 12, 0.3)"),
  web: theme("#eaf7ff", "#38bdf8", "#0284c7", "rgba(2, 132, 199, 0.28)"),
  math: theme("#f2f8e8", "#a3e635", "#65a30d", "rgba(101, 163, 13, 0.28)"),
  encoding: theme("#eef1ff", "#818cf8", "#4f46e5", "rgba(79, 70, 229, 0.3)"),
  random: theme("#fff1e6", "#fb923c", "#ea580c", "rgba(234, 88, 12, 0.3)"),
  qr: theme("#e9f7f2", "#2dd4bf", "#0d9488", "rgba(13, 148, 136, 0.3)"),
  mockups: theme("#f2ecff", "#a78bfa", "#7c3aed", "rgba(124, 58, 237, 0.32)"),
  utility: theme("#f1f2f7", "#94a3b8", "#475569", "rgba(71, 85, 105, 0.3)"),
};

const fallback = theme(
  "#f5f2ff",
  "#a78bfa",
  "#7c3aed",
  "rgba(124, 58, 237, 0.3)",
);

export function categoryTheme(slug: string): CategoryTheme {
  return themes[slug] ?? fallback;
}
