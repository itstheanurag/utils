export type DocxResult = {
  value: string;
  messages: Array<{ type: string; message: string }>;
};

type MammothBrowser = {
  convertToHtml(
    input: { arrayBuffer: ArrayBuffer },
    options?: Record<string, unknown>,
  ): Promise<DocxResult>;
  extractRawText(input: { arrayBuffer: ArrayBuffer }): Promise<DocxResult>;
};

async function mammoth(): Promise<MammothBrowser> {
  const module = await import("mammoth/mammoth.browser");
  const candidate =
    (module as unknown as { default?: MammothBrowser }).default ??
    (module as unknown as MammothBrowser);
  if (!candidate?.convertToHtml)
    throw new Error("The DOCX reader could not be loaded.");
  return candidate;
}

export async function docxToHtml(file: File): Promise<DocxResult> {
  const reader = await mammoth();
  return reader.convertToHtml({ arrayBuffer: await file.arrayBuffer() });
}

export async function docxToText(file: File): Promise<DocxResult> {
  const reader = await mammoth();
  return reader.extractRawText({ arrayBuffer: await file.arrayBuffer() });
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function inlineMarkdown(value: string): string {
  return value
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/~~([^~]+)~~/g, "$1");
}

function paragraph(
  text: string,
  options: { heading?: number; bullet?: boolean } = {},
): string {
  const content = escapeXml(text);
  const size = options.heading ? 36 - options.heading * 4 : 22;
  const bold = options.heading ? "<w:b/>" : "";
  const prefix = options.bullet ? "• " : "";
  const spacing = options.heading ? 240 : 120;
  return `<w:p><w:pPr><w:spacing w:after="${spacing}"/></w:pPr><w:r><w:rPr>${bold}<w:sz w:val="${size}"/><w:szCs w:val="${size}"/></w:rPr><w:t xml:space="preserve">${prefix}${content}</w:t></w:r></w:p>`;
}

export async function textToDocx(
  source: string,
  mode: "text" | "markdown" = "text",
): Promise<Blob> {
  const JSZip = (await import("jszip")).default;
  const zip = new JSZip();
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const paragraphs: string[] = [];

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (mode === "markdown") {
      const heading = /^(#{1,6})\s+(.*)$/.exec(line);
      if (heading) {
        paragraphs.push(
          paragraph(inlineMarkdown(heading[2]), {
            heading: heading[1].length,
          }),
        );
        continue;
      }
      const bullet = /^\s*[-*+]\s+(.*)$/.exec(line);
      if (bullet) {
        paragraphs.push(paragraph(inlineMarkdown(bullet[1]), { bullet: true }));
        continue;
      }
      if (/^\s*>\s?/.test(line)) {
        paragraphs.push(
          paragraph(inlineMarkdown(line.replace(/^\s*>\s?/, "")), {}),
        );
        continue;
      }
    }
    if (!line) {
      paragraphs.push("<w:p/>");
      continue;
    }
    paragraphs.push(
      paragraph(mode === "markdown" ? inlineMarkdown(line) : line),
    );
  }

  const document = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:body>${paragraphs.join("")}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body>
</w:document>`;

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`;

  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  const documentRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr></w:rPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
</w:styles>`;

  zip.file("[Content_Types].xml", contentTypes);
  zip.file("_rels/.rels", rootRels);
  zip.file("word/document.xml", document);
  zip.file("word/_rels/document.xml.rels", documentRels);
  zip.file("word/styles.xml", styles);

  const bytes = await zip.generateAsync({ type: "uint8array" });
  return new Blob([bytes as BlobPart], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
}
