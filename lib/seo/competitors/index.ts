import type { Competitor } from "../types";
import { pdfCompetitors } from "./pdf";
import { imageCompetitors } from "./image";
import { conversionCompetitors } from "./conversion";
import { mediaCompetitors } from "./media";

export const competitors: Competitor[] = [
  ...pdfCompetitors,
  ...imageCompetitors,
  ...conversionCompetitors,
  ...mediaCompetitors,
];

export const competitorBySlug = new Map(
  competitors.map((competitor) => [competitor.slug, competitor]),
);

export function requireCompetitor(slug: string): Competitor {
  const competitor = competitorBySlug.get(slug);
  if (!competitor) throw new Error(`Unknown competitor: ${slug}`);
  return competitor;
}
