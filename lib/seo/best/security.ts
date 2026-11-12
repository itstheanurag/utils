import type { BestPage } from "../types";
export const securityBest: BestPage[] = [
{
    slug: "free-password-generators",
    title: "Best free password generators in 2026",
    intro:
      "The best password generator is the one that uses a trustworthy source of randomness, runs somewhere you trust, and gives you control over length and character sets. We compared browser generators, password manager tools and command-line options on privacy, entropy, customisation and ease of use. For everyday accounts, a local generator plus a password manager is the practical setup.",
    rubric: [
      { criterion: "Randomness and entropy", weight: "30%" },
      { criterion: "Privacy and processing model", weight: "25%" },
      { criterion: "Customisation", weight: "20%" },
      { criterion: "Passphrase support", weight: "15%" },
      { criterion: "Ease of use", weight: "10%" },
    ],
    items: [
      {
        name: "utils.sbs Password Generator",
        href: "/tools/password-generator",
        ours: true,
        bestFor:
          "A local password with control over length, symbols and character sets.",
        pricing: "Free",
        pros: [
          "Runs locally in the browser with no account.",
          "Adjustable length and character options.",
          "No password is sent to a server.",
        ],
        cons: [
          "Does not store or manage passwords.",
          "You still need a password manager for daily use.",
        ],
        verdict:
          "The simplest private option for generating a password now. Copy it into your password manager and close the tab.",
      },
      {
        name: "Bitwarden Password Generator",
        href: "https://bitwarden.com/password-generator/",
        bestFor:
          "A reputable open-source generator from a password manager ecosystem.",
        pricing: "Free",
        pros: [
          "Open-source and widely reviewed.",
          "Browser generator works without an account.",
          "Password and passphrase modes.",
        ],
        cons: [
          "The best experience is inside the Bitwarden vault.",
          "You still need to store the generated password somewhere.",
        ],
        verdict:
          "A strong choice if you already use Bitwarden or want an open-source generator with a good track record.",
      },
      {
        name: "1Password Password Generator",
        href: "https://1password.com/password-generator",
        bestFor:
          "A polished free generator from a well-known password manager.",
        pricing: "Free generator; paid password manager",
        pros: [
          "Simple, clear interface.",
          "Password and passphrase options.",
          "Backed by a mature security product.",
        ],
        cons: [
          "The generator is a lead-in to the paid manager.",
          "Storage is separate from the generator.",
        ],
        verdict:
          "A convenient option if you are evaluating 1Password. The generator is free, but the full value is in the paid vault.",
      },
      {
        name: "KeePassXC",
        href: "https://keepassxc.org/",
        bestFor:
          "A free, local-first password manager with a built-in generator.",
        pricing: "Free, open source",
        pros: [
          "Runs locally and stores the encrypted database on your device.",
          "Built-in password and passphrase generation.",
          "Open source and cross-platform.",
        ],
        cons: [
          "Requires installing a desktop app.",
          "Syncing the database is your responsibility.",
        ],
        verdict:
          "The best free choice if you want generation and storage in one local package. It is more work to set up than a web generator.",
      },
      {
        name: "utils.sbs Passphrase Generator",
        href: "/tools/passphrase-generator",
        ours: true,
        bestFor:
          "Creating a memorable multi-word passphrase locally.",
        pricing: "Free",
        pros: [
          "Runs locally in the browser.",
          "Generates word-based passphrases.",
          "Useful when a long password must be typed by hand.",
        ],
        cons: [
          "Passphrases are longer to type than short passwords.",
          "Word-list quality determines the strength.",
        ],
        verdict:
          "A good option for master passwords or accounts you type regularly. Use enough words and avoid reusing the phrase.",
      },
      {
        name: "OpenSSL rand",
        href: "https://www.openssl.org/",
        bestFor:
          "Generating random values in a script or terminal.",
        pricing: "Free, open source",
        pros: [
          "Uses the operating system's cryptographic random source.",
          "Runs locally with no dependencies beyond OpenSSL.",
          "Easy to script.",
        ],
        cons: [
          "Command-line only.",
          "You must handle encoding and storage correctly.",
        ],
        verdict:
          "The right tool for automation and server work. For a human-facing password, a generator with a clear character preview is easier to use safely.",
      },
    ],
    tested:
      "Features and free access were checked in November 2026. We verified the local utils.sbs password and passphrase generators in the browser. We did not run a statistical randomness test on every tool; all options here use either the browser's cryptographic randomness or an established password manager. For high-value accounts, use a reputable password manager and enable two-factor authentication.",
    faqs: [
      {
        question: "What is the best free password generator?",
        answer:
          "For a quick local password, utils.sbs Password Generator is the simplest option. For generation plus storage, KeePassXC or Bitwarden is a better long-term setup.",
      },
      {
        question: "Which password generator is safest?",
        answer:
          "Use a generator that runs locally or comes from a reputable password manager, and make sure it uses cryptographic randomness. Avoid generators that send the password to a server.",
      },
      {
        question: "How long should a generated password be?",
        answer:
          "Length matters more than complexity. Use at least 16 random characters for important accounts, or a passphrase of several random words. Enable two-factor authentication where possible.",
      },
      {
        question: "Should I use a password or a passphrase?",
        answer:
          "Use a random password for accounts stored in a password manager. Use a passphrase when you need to type or remember the secret, such as a master password.",
      },
      {
        question: "Can I reuse a strong password?",
        answer:
          "No. Reuse means one breach can expose multiple accounts. Generate a unique password for every account and store them in a password manager.",
      },
    ],
    bottomLine:
      "Generate a unique password with utils.sbs for a one-off account, or use KeePassXC or Bitwarden if you want generation and storage together. For master passwords, a long passphrase from the local passphrase generator is easier to type safely.",
    related: ["free-json-formatters", "free-image-compressors"],
    reviewed: "2026-11-12",
  },
];
