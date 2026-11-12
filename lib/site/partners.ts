/**
 * Partner slots for the landing page.
 *
 * Add real partners here. Keep logos local (for example, put them in
 * `public/partners/` and use `/partners/name.png`) so no image-host
 * configuration is needed.
 *
 * `placeholder` entries only render in development. That lets the layout be
 * designed locally without shipping an empty ad box to production.
 */
export type Partner = {
  name: string;
  tagline: string;
  href?: string;
  logoSrc?: string;
  accent?: string;
  placeholder?: boolean;
};

export const partners: Partner[] = [
  {
    placeholder: true,
    name: "Your product here",
    tagline:
      "A quiet spot for a tool, service or product the shelf's readers would actually use.",
    accent: "#d8f36b",
  },
];
