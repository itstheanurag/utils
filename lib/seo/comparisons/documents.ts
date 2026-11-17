import type { FormatComparison } from "../types";
export const documentComparisons: FormatComparison[] = [
  {
    slug: "pdf-vs-jpg",
    a: {
      name: "PDF",
      summary:
        "A page-based document format that preserves text, vectors, layout and multiple pages.",
    },
    b: {
      name: "JPG",
      summary:
        "A single raster image format, ideal for photographs and universal sharing.",
    },
    verdict:
      "Use PDF when the file is a document: multiple pages, selectable text, print layout or a form. Use JPG when you need a single image for a website, social post or email preview. Converting a PDF to JPG turns each page into a picture, which is useful for previews but loses selectable text and document structure.",
    intro:
      "PDF and JPG answer different questions. PDF asks how a document should look on a page, with text, images and layout preserved. JPG asks how a single photograph or graphic should look as pixels. That difference matters when you convert between them: a PDF-to-JPG export is a picture of a page, not a document you can edit. This comparison explains when each format is the right output and what is lost in conversion.",
    rows: [
      {
        label: "Structure",
        a: "Pages, text, vectors, images and metadata",
        b: "A single raster image",
      },
      {
        label: "Selectable text",
        a: "Yes, if the PDF contains text",
        b: "No",
      },
      {
        label: "Multiple pages",
        a: "Yes",
        b: "No — one image per file",
      },
      {
        label: "Compression",
        a: "Varies; can be lossless or lossy",
        b: "Lossy",
      },
      {
        label: "Transparency",
        a: "Supported in some contexts",
        b: "No",
      },
      {
        label: "Editing",
        a: "Requires a PDF editor; layout is fixed",
        b: "Editable in any image editor",
      },
      {
        label: "Print",
        a: "Designed for print and page layout",
        b: "Possible, but resolution and colour must be managed",
      },
      {
        label: "Web use",
        a: "Good for downloadable documents",
        b: "Good for previews, thumbnails and photos",
      },
      {
        label: "Best for",
        a: "Contracts, reports, forms, ebooks, invoices",
        b: "Photos, social images, page previews",
      },
    ],
    chooseA: [
      "The file has multiple pages or a fixed print layout.",
      "You need selectable text, links or form fields.",
      "The document will be printed, signed or archived.",
      "You are sending a report, invoice or contract.",
    ],
    chooseB: [
      "You need a single image for a website or social post.",
      "You want a thumbnail or preview of a PDF page.",
      "The content is primarily a photograph or graphic.",
      "The receiving system accepts images but not PDFs.",
    ],
    technical: [
      {
        heading: "A PDF is a page description, JPG is a pixel grid",
        body: "A PDF describes where text, images and vector shapes go on a page. The text remains text, which is why you can select it, search it and occasionally copy it out. JPG stores a grid of pixels and nothing else. When you convert PDF to JPG, the renderer draws each page into an image, so text becomes part of the picture. That is fine for a preview, but it removes searchability, accessibility and the ability to edit the words.",
      },
      {
        heading: "Scanned PDFs are already images",
        body: "Not every PDF contains selectable text. A scanned document is often a series of images wrapped in a PDF container. Converting that PDF to JPG may not lose anything that was not already lost, but it also will not add text. If you need searchable text from a scan, you need OCR before or during conversion. Check whether the PDF has a text layer before assuming a conversion will preserve it.",
      },
      {
        heading: "Resolution and print quality",
        body: "A JPG export needs enough pixels to be useful. A low-resolution render of an A4 page can look fine on screen and terrible in print. For a preview, 150 DPI is often enough; for print, aim higher and check the physical dimensions. PDFs handle vector text and images at their native resolution, which is why they remain the safer format for documents that will be printed or scaled.",
      },
    ],
    gotchas: [
      "PDF to JPG loses selectable text, links and form fields.",
      "A multi-page PDF becomes multiple JPG files, not one image.",
      "Scanned PDFs may contain no text layer, so conversion cannot preserve searchability.",
      "Low-resolution JPG exports look blurry when printed or zoomed.",
      "JPG compression adds artifacts around small text and thin lines.",
    ],
    steps: [
      "Open the PDF to Images tool and load the PDF.",
      "Choose the page range and the output image format.",
      "Set a resolution that matches the intended use: screen, social or print.",
      "Download the images and keep the original PDF as the master.",
    ],
    toolSlugs: ["pdf-to-images", "image-to-pdf", "pdf-to-text"],
    faqs: [
      {
        question: "Should I use PDF or JPG for a document?",
        answer:
          "Use PDF for documents with text, multiple pages or a print layout. Use JPG only when you need a single image, such as a preview or social post.",
      },
      {
        question: "Does converting PDF to JPG keep the text selectable?",
        answer:
          "No. JPG is a picture format. Text becomes pixels and can no longer be selected or searched. Keep the PDF if you need selectable text.",
      },
      {
        question: "Can I convert a JPG back to PDF?",
        answer:
          "Yes. The JPG is placed on a PDF page, but it remains an image inside the PDF. Converting back does not restore text or document structure.",
      },
      {
        question: "Why is my scanned PDF not searchable?",
        answer:
          "A scanned PDF often contains images rather than a text layer. You need OCR to recognise the text before it can be selected or searched.",
      },
      {
        question: "What resolution should I use for PDF to JPG?",
        answer:
          "Use a higher resolution for print and a lower one for screen previews. Check the output at 100% zoom and at the intended print size before using it.",
      },
    ],
    related: ["png-vs-jpg", "webp-vs-jpg"],
    reviewed: "2026-11-12",
  },
  {
    slug: "markdown-vs-html",
    a: {
      name: "Markdown",
      summary:
        "A lightweight writing format with simple syntax, designed to be readable as plain text.",
    },
    b: {
      name: "HTML",
      summary:
        "The markup language of the web, with full control over structure, links, media and styling.",
    },
    verdict:
      "Write in Markdown when the content is prose you want to edit quickly and publish in multiple places. Use HTML when you need precise structure, custom components, embedded media or styling. Many workflows use both: write in Markdown, then convert to HTML for the web.",
    intro:
      "Markdown and HTML both describe documents, but they target different stages of the workflow. Markdown is a writing format: short, readable and easy to version. HTML is a rendering format with complete control over structure and presentation. The common mistake is assuming a Markdown conversion will preserve every HTML feature, or that HTML is necessary for content that Markdown can express cleanly.",
    rows: [
      {
        label: "Purpose",
        a: "Readable writing and lightweight formatting",
        b: "Document structure and web rendering",
      },
      {
        label: "Syntax",
        a: "Short punctuation such as #, * and []()",
        b: "Tags with attributes",
      },
      {
        label: "Readability as source",
        a: "High",
        b: "Lower because of tag noise",
      },
      {
        label: "Styling",
        a: "No built-in styling",
        b: "CSS classes, styles and structure",
      },
      {
        label: "Embedded media",
        a: "Images and links, with limited options",
        b: "Full control over images, video, audio and embeds",
      },
      {
        label: "Tables",
        a: "Simple tables in most flavours",
        b: "Arbitrary table structure",
      },
      {
        label: "Raw HTML",
        a: "Often allowed, but flavour-dependent",
        b: "Native",
      },
      {
        label: "Tooling",
        a: "Editors, static site generators, docs platforms",
        b: "Browsers, frameworks, CMSs",
      },
      {
        label: "Security",
        a: "Safer by default in many renderers",
        b: "Needs sanitisation for untrusted content",
      },
      {
        label: "Best for",
        a: "Notes, READMEs, articles, docs",
        b: "Web pages, email templates, custom layouts",
      },
    ],
    chooseA: [
      "You are writing prose that people will edit and review.",
      "The content will be published to several platforms.",
      "You want a clean diff in version control.",
      "You do not need custom layout or interactive components.",
    ],
    chooseB: [
      "You need precise structure, classes or embedded media.",
      "The page includes forms, components or custom styling.",
      "The destination expects HTML directly.",
      "You need control that Markdown cannot express.",
    ],
    technical: [
      {
        heading: "Markdown is a source format, HTML is a target",
        body: "Markdown is designed to be readable before it is rendered. A heading is a line starting with #; a link is text in brackets followed by a URL. An HTML document uses explicit tags and attributes. Most publishing pipelines convert Markdown to HTML, so the HTML is still there — you just do not write it by hand. That separation keeps the source clean while letting the renderer add structure and styling.",
      },
      {
        heading: "Flavours and extensions",
        body: "There is no single Markdown standard in everyday use. CommonMark defines a core syntax, while GitHub Flavored Markdown, MDX and various documentation tools add tables, task lists, footnotes and embedded components. A table that renders in one tool may not render in another. If portability matters, stick to the common core and test the output in the target renderer.",
      },
      {
        heading: "HTML in Markdown and sanitisation",
        body: "Many Markdown renderers allow raw HTML, which is useful for an embed or a custom detail block but creates a security risk when the content comes from users. Sanitise untrusted HTML before rendering it. The same applies to Markdown that allows raw HTML. If you control the content, raw HTML is convenient; if you do not, treat it as untrusted input.",
      },
    ],
    gotchas: [
      "Markdown flavours differ. Tables, footnotes and task lists are not universal.",
      "A single line break may not become a line break in HTML without a blank line or explicit tag.",
      "Raw HTML inside Markdown is often allowed and must be sanitised.",
      "Markdown has no styling system; the rendered HTML depends on the host's CSS.",
      "Converting HTML to Markdown can lose classes, ids, custom attributes and complex layout.",
    ],
    steps: [
      "Open the Markdown to HTML converter and paste the Markdown.",
      "Convert and inspect the generated structure, especially tables and links.",
      "Sanitise the HTML if it comes from an untrusted source.",
      "Keep the Markdown as the editable source and publish the HTML.",
    ],
    toolSlugs: ["markdown-to-html", "html-to-markdown", "text-to-pdf"],
    faqs: [
      {
        question: "Is Markdown better than HTML?",
        answer:
          "Markdown is better for writing and editing prose. HTML is better for precise structure, styling and interactive pages. Most web workflows use Markdown as the source and HTML as the output.",
      },
      {
        question: "Can I convert Markdown to HTML without losing formatting?",
        answer:
          "For common headings, lists, links, code blocks and emphasis, yes. Complex tables, custom components and flavour-specific extensions may need adjustment in the target renderer.",
      },
      {
        question: "Does Markdown support tables?",
        answer:
          "Many flavours do, including GitHub Flavored Markdown, but the original Markdown specification did not. Check the renderer you will use.",
      },
      {
        question: "Is HTML in Markdown safe?",
        answer:
          "Only if you trust the source or sanitise it. Raw HTML can contain scripts and unsafe attributes. Treat user-submitted Markdown as untrusted.",
      },
      {
        question: "Why does my Markdown line break not show?",
        answer:
          "CommonMark treats a single newline as a space. Use a blank line for a new paragraph or an explicit line-break syntax supported by your renderer.",
      },
    ],
    related: ["json-vs-yaml"],
    reviewed: "2026-11-12",
  },
  {
    slug: "pdf-vs-docx",
    a: {
      name: "PDF",
      summary:
        "A fixed-layout document format designed for sharing, printing and preserving appearance.",
    },
    b: {
      name: "DOCX",
      summary:
        "An editable word-processing document that reflows text and supports comments and tracked changes.",
    },
    verdict:
      "Use PDF when the document is finished and must look the same everywhere: contracts, invoices, resumes and print files. Use DOCX while the content is still being written, reviewed or edited. Converting PDF to DOCX can recover text, but complex layout, fonts and tables often shift.",
    intro:
      "PDF and DOCX solve different problems. PDF freezes a page so it looks the same on every device. DOCX keeps the document editable so text can reflow, comments can be added and tracked changes can be reviewed. People often convert one to the other, but the conversion is rarely perfect. This comparison explains what is preserved, what is lost and when to keep both formats.",
    rows: [
      {
        label: "Layout",
        a: "Fixed pages",
        b: "Reflowing text",
      },
      {
        label: "Editing",
        a: "Requires a PDF editor",
        b: "Designed for editing",
      },
      {
        label: "Collaboration",
        a: "Limited comments and annotations",
        b: "Comments, tracked changes and suggestions",
      },
      {
        label: "Text selection",
        a: "Yes, if the PDF has a text layer",
        b: "Yes",
      },
      {
        label: "Fonts",
        a: "Embedded or referenced by the PDF",
        b: "Depends on fonts installed or embedded by the editor",
      },
      {
        label: "Print fidelity",
        a: "High and predictable",
        b: "Depends on the viewer and printer",
      },
      {
        label: "Forms",
        a: "Supported in PDF forms",
        b: "Word content controls",
      },
      {
        label: "Accessibility",
        a: "Good if tagged correctly",
        b: "Good if structured correctly",
      },
      {
        label: "Best for",
        a: "Final documents, sharing and print",
        b: "Drafting, editing and review",
      },
    ],
    chooseA: [
      "The document is final and should not reflow.",
      "You need consistent printing or signing.",
      "You are sending an invoice, contract or resume.",
      "You want the layout to look the same on every device.",
    ],
    chooseB: [
      "The content is still being written or reviewed.",
      "You need tracked changes, comments or suggestions.",
      "The text must reflow for different page sizes.",
      "Another person will edit the document later.",
    ],
    technical: [
      {
        heading: "Fixed layout versus reflow",
        body: "A PDF describes where each element sits on a page. That is why it looks consistent but is harder to edit. DOCX stores a stream of paragraphs, styles and objects, and the word processor lays them out again for the current page size and fonts. Converting PDF to DOCX asks the converter to infer that structure, which is why results vary.",
      },
      {
        heading: "Text layers and scans",
        body: "A PDF created from a word processor usually contains a text layer, so the words can be extracted. A scanned PDF contains images, not text. Converting a scan to DOCX requires OCR, and the result needs proofreading. Check whether the PDF has selectable text before expecting a clean conversion.",
      },
      {
        heading: "Fonts, tables and images",
        body: "PDF can embed fonts, so the file looks the same even if the viewer lacks the typeface. DOCX depends on the fonts available to the editor and the recipient. Complex tables, columns, text boxes and floating images are common sources of layout drift. For a critical document, keep the PDF as the final copy and use DOCX only as the working source.",
      },
    ],
    gotchas: [
      "PDF to DOCX cannot always preserve complex layout.",
      "Scanned PDFs need OCR and a proofreading pass.",
      "Missing fonts can change line breaks and pagination.",
      "Converting DOCX to PDF can change hyperlinks, fields or comments.",
      "Keep the editable DOCX if the document may need updates later.",
    ],
    steps: [
      "Use the PDF to Text tool to extract the content when you need the words.",
      "Rebuild the document in a word processor if you need a DOCX file.",
      "Export the finished document to PDF for sharing or printing.",
      "Keep both the DOCX source and the final PDF.",
    ],
    toolSlugs: ["pdf-to-text", "text-to-pdf", "markdown-to-pdf"],
    faqs: [
      {
        question: "Should I send a PDF or a DOCX?",
        answer:
          "Send a PDF when the document is final and the layout matters. Send DOCX when the recipient needs to edit or comment on the content.",
      },
      {
        question: "Can I convert PDF to DOCX without losing formatting?",
        answer:
          "Simple text and images often convert well. Complex layout, custom fonts, tables and text boxes frequently shift and need manual cleanup.",
      },
      {
        question: "Why is my scanned PDF not editable after conversion?",
        answer:
          "A scan contains images rather than text. You need OCR to recognise the characters before they can be edited.",
      },
      {
        question: "Does this site create DOCX files?",
        answer:
          "The browser tools here focus on PDF creation, extraction and conversion. For a DOCX file, rebuild the content in a word processor from the extracted text.",
      },
    ],
    related: ["markdown-vs-html", "pdf-vs-jpg"],
    reviewed: "2026-11-12",
  },
];
