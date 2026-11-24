export const MAX_NAV_SPONSORS = 10;

/**
 * Set NEXT_PUBLIC_DODO_SPONSOR_URL to your Dodo Payments checkout link when
 * sponsorships go live. Until set, the navbar "+" slot stays as a quiet
 * placeholder trigger.
 */
export const SPONSOR_CHECKOUT_URL: string | null =
  process.env.NEXT_PUBLIC_DODO_SPONSOR_URL ?? null;

export type NavSponsor = {
  id: string;
  name: string;
  href: string;
  logoSrc: string;
  tagline?: string;
  accent?: string;
};

/**
 * Active navbar sponsors (up to MAX_NAV_SPONSORS = 10 logos).
 * Add entries here as sponsors sign up via Dodo Payments.
 */
export const navSponsors: NavSponsor[] = [];
