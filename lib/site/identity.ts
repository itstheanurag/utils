export const FOUNDER = {
  name: "Gaurav",
  handle: "itstheanurag",
} as const;

export type SocialProfile = {
  id: "x" | "linkedin" | "youtube" | "github";
  label: string;
  handle: string;
  href: string;
};

export const SOCIAL_PROFILES: SocialProfile[] = [
  {
    id: "x",
    label: "X",
    handle: "@itstheanurag",
    href: "https://x.com/itstheanurag",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    handle: "Gaurav",
    href: "https://www.linkedin.com/in/itstheanurag/",
  },
  {
    id: "youtube",
    label: "YouTube",
    handle: "@itstheanurag",
    href: "https://www.youtube.com/@itstheanurag",
  },
  {
    id: "github",
    label: "GitHub",
    handle: "itstheanurag",
    href: "https://github.com/itstheanurag",
  },
];

export const SOCIAL_SAME_AS = SOCIAL_PROFILES.map((profile) => profile.href);
