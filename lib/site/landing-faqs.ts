export type LandingFaq = {
  question: string;
  answer: string;
};

export const landingFaqs: LandingFaq[] = [
  {
    question: "Are the tools really free?",
    answer:
      "Yes. Every tool on utils.sbs is free to use, with no account, no trial and no per-file charge. Open a page, do the job and download the result.",
  },
  {
    question: "Do my files get uploaded?",
    answer:
      "No. Files are read and processed by JavaScript in your browser whenever the browser platform allows it. There is no file-upload endpoint behind the tools.",
  },
  {
    question: "What is a studio?",
    answer:
      "A studio is a larger workspace for a job that needs more than one step, such as editing a PDF, retouching an image or building a social post. It keeps the same local-first rules as the single tools.",
  },
  {
    question: "Do the tools work offline?",
    answer:
      "The processing runs locally, but the site itself still needs a connection to load. Once a page is open, your files stay in the tab and are not sent anywhere.",
  },
  {
    question: "What are the limits?",
    answer:
      "Practical limits come from your device and browser: memory, CPU, canvas size and supported codecs. Very large videos, PDFs or images can be slow on low-memory phones and laptops.",
  },
  {
    question: "Can I request a tool?",
    answer:
      "Yes. Use the contact page and describe the job you are trying to finish. Small, specific requests are the easiest to ship.",
  },
];
