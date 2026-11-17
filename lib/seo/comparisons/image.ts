import type { FormatComparison } from "../types";
export const imageComparisons: FormatComparison[] = [
  {
    slug: "png-vs-jpg",
    a: {
      name: "PNG",
      summary:
        "Lossless compression with transparency. Best for screenshots, logos, UI assets and sharp-edged graphics.",
    },
    b: {
      name: "JPG",
      summary:
        "Lossy compression with small photographic files. Best for photos where fine detail matters less than size.",
    },
    verdict:
      "Use PNG for screenshots, logos, icons and anything that needs transparency or perfectly crisp edges. Use JPG for photographs when a small file matters more than pixel-perfect detail. If you want both transparency and a small file, WebP or AVIF is usually the better answer than either one.",
    intro:
      "PNG and JPG are the two formats most people reach for, but they compress images in opposite ways. PNG keeps every pixel exactly as it was; JPG throws away detail the eye is less likely to notice. That single difference explains why a logo looks terrible as a JPG, why a photo can be five times larger as a PNG, and why re-saving the same JPG slowly makes it worse. This comparison covers the practical differences, the cases where each format wins, and the mistakes that are easy to avoid.",
    rows: [
      {
        label: "Compression",
        a: "Lossless — every pixel is preserved",
        b: "Lossy — fine detail is discarded to save space",
      },
      {
        label: "Transparency",
        a: "Yes — full alpha channel",
        b: "No — transparent areas become a solid colour",
      },
      {
        label: "Best subject",
        a: "Screenshots, logos, icons, diagrams, text",
        b: "Photographs, gradients, large hero images",
      },
      {
        label: "Typical photo size",
        a: "Large",
        b: "Much smaller at the same visual quality",
      },
      {
        label: "Sharp edges and text",
        a: "Crisp",
        b: "Can show ringing and blocky artifacts",
      },
      {
        label: "Re-saving the file",
        a: "No further quality loss",
        b: "Cumulative quality loss",
      },
      {
        label: "Animation",
        a: "Not in standard PNG (APNG is a separate extension)",
        b: "No",
      },
      {
        label: "Colour depth",
        a: "Up to 48-bit truecolour plus alpha",
        b: "24-bit truecolour",
      },
      {
        label: "Metadata",
        a: "Optional text chunks",
        b: "EXIF, GPS and camera data are common",
      },
      {
        label: "Browser support",
        a: "Universal",
        b: "Universal",
      },
    ],
    chooseA: [
      "The image has transparency, such as a logo, sticker or UI overlay.",
      "You are exporting a screenshot, chart, diagram or text-heavy graphic.",
      "You need to edit and re-save the file repeatedly without degrading it.",
      "The image is flat-colour art where a lossy codec creates visible artifacts.",
    ],
    chooseB: [
      "The image is a photograph with smooth gradients and natural detail.",
      "File size matters for a web page, email or upload limit.",
      "You do not need transparency and the image has no sharp text or line art.",
      "You can keep the original and avoid re-saving the JPG many times.",
    ],
    technical: [
      {
        heading: "How the two compressions differ",
        body: "PNG is a lossless format: the encoder finds repeated patterns and stores them more efficiently, but the decoder reconstructs exactly the pixels you started with. JPG uses a lossy transform that converts the image into frequency information and discards the high-frequency detail people are least likely to notice. That is why a photo can shrink dramatically as a JPG while a PNG stays large. It is also why a JPG saved at a low quality develops blocky areas and coloured fringes around hard edges, and why each additional save can add another generation of damage.",
      },
      {
        heading: "Transparency, colour and animation",
        body: "PNG carries a full alpha channel, so a logo can sit on any background without a white box around it. JPG has no alpha channel, which is why transparent areas usually turn white or black when an image is exported as JPG. PNG also supports higher bit depths, which helps with gradients and professional graphics work. Neither format is a good choice for animation in 2026: use WebP, AVIF or a video format instead. For print workflows, check the colour space separately — a CMYK JPG can look different in a browser than it does in a print application.",
      },
      {
        heading: "File size in practice",
        body: "The right question is not which format is smaller in general, but which is smaller for this image. A photograph saved as PNG is often several times larger than a high-quality JPG with no visible difference at normal viewing size. A screenshot saved as JPG may be smaller than the PNG, but the text and interface edges can turn fuzzy, which makes the file look lower quality even if the numbers are better. Converting a JPG to PNG never restores detail that was already lost; it only changes the container. If you need a smaller file with transparency, convert to WebP and keep the PNG as the master.",
      },
    ],
    gotchas: [
      "JPG does not support transparency. If a logo has a transparent background, exporting it as JPG will fill that area with a solid colour.",
      "Re-saving a JPG repeatedly degrades it. Keep the original and export once at the quality you need.",
      "Converting a photo from JPG to PNG does not improve quality — it usually just makes the file larger.",
      "Low-quality JPG is a poor choice for screenshots, code, charts and small text because compression artifacts collect around sharp edges.",
      "A PNG screenshot can be many megabytes. Resize it to the dimensions you actually need before publishing.",
    ],
    steps: [
      "Open the Image Converter and drop in the file you want to change.",
      "Choose PNG for graphics, screenshots or transparency, or JPG for photographs.",
      "For JPG, pick a quality level and check the preview for artifacts around text and edges.",
      "Download the converted file and keep the original as your master copy.",
    ],
    toolSlugs: ["image-converter", "image-compressor", "image-resizer"],
    faqs: [
      {
        question: "Is PNG better quality than JPG?",
        answer:
          "PNG preserves the exact pixels, so it is higher quality in the sense that nothing is discarded. JPG can still look excellent for photographs at a sensible quality setting. The better choice depends on the image: PNG for graphics, screenshots and transparency; JPG for photos where file size matters.",
      },
      {
        question: "Does converting a JPG to PNG improve the image?",
        answer:
          "No. A JPG has already discarded detail. Converting it to PNG changes the container but cannot bring that detail back, and the PNG will usually be larger. Convert to PNG only when you need a lossless working file or transparency.",
      },
      {
        question: "Which format is smaller, PNG or JPG?",
        answer:
          "For photographs, JPG is usually much smaller at a similar visual quality. For simple graphics with large areas of flat colour, a well-optimised PNG can be competitive, but WebP or AVIF will often be smaller than both.",
      },
      {
        question: "Does PNG support transparent backgrounds?",
        answer:
          "Yes. PNG has a full alpha channel, so you can have fully or partially transparent pixels. JPG does not support transparency.",
      },
      {
        question: "Which should I use for a website?",
        answer:
          "Use WebP or AVIF first when browser support allows it, with JPG as a fallback for photographs. Use PNG for images that need transparency or perfectly crisp text and edges, such as logos and interface graphics.",
      },
      {
        question: "Is JPG good for screenshots?",
        answer:
          "Usually not. Screenshots contain text and sharp interface edges, which are exactly where JPG compression artifacts show up. PNG or WebP is a better choice for screenshots.",
      },
    ],
    related: ["webp-vs-png", "webp-vs-jpg"],
    reviewed: "2026-11-12",
  },
  {
    slug: "webp-vs-png",
    a: {
      name: "WebP",
      summary:
        "A modern web format with lossy and lossless modes, transparency and animation in one file.",
    },
    b: {
      name: "PNG",
      summary:
        "A lossless raster format with universal support, transparency and exact pixel fidelity.",
    },
    verdict:
      "Use WebP for images delivered on the web: it is usually 25-35% smaller than PNG at a comparable quality and still supports transparency. Keep PNG as the master or archival copy, and use it wherever a tool, printer or older application cannot open WebP. If you need a guaranteed fallback for very old browsers, pair WebP with a PNG or JPG fallback.",
    intro:
      "WebP was designed for the web, and PNG was designed for lossless images. That difference shows up in file size, compatibility and what happens when you edit and re-save. For a new website, WebP is often the better delivery format; for a master file you will keep editing, PNG is still the safer choice. This comparison covers the two WebP modes, where PNG still wins, and how to convert between them without losing transparency.",
    rows: [
      {
        label: "Compression",
        a: "Lossy or lossless — you choose",
        b: "Lossless only",
      },
      {
        label: "Transparency",
        a: "Yes — alpha channel in both modes",
        b: "Yes — alpha channel",
      },
      {
        label: "Animation",
        a: "Yes — animated WebP",
        b: "Standard PNG is still; APNG is a separate extension",
      },
      {
        label: "Browser support",
        a: "All current browsers; older Safari versions lack full support",
        b: "Universal",
      },
      {
        label: "File size at similar quality",
        a: "Usually 25-35% smaller than PNG",
        b: "Larger, especially for photographs",
      },
      {
        label: "Photographs",
        a: "Small at high visual quality in lossy mode",
        b: "Large because every pixel is preserved",
      },
      {
        label: "Screenshots and text",
        a: "Good at high quality; lossy mode can soften edges",
        b: "Exact pixels and crisp edges",
      },
      {
        label: "Re-saving",
        a: "Lossy WebP degrades; lossless WebP does not",
        b: "No quality loss",
      },
      {
        label: "Colour depth",
        a: "8-bit channels with alpha",
        b: "Up to 16-bit channels plus alpha",
      },
      {
        label: "Best for",
        a: "Website delivery, responsive images, modern apps",
        b: "Masters, archives, print, maximum compatibility",
      },
    ],
    chooseA: [
      "You are publishing images on a website and want smaller files.",
      "The image needs transparency and you want a smaller file than PNG.",
      "You want one format that can handle stills, transparency and simple animation.",
      "You can provide a fallback for older browsers or software.",
    ],
    chooseB: [
      "You need a lossless master that can be edited and re-saved safely.",
      "The file has to open in older software, a printer workflow or an embedded device.",
      "You need higher bit-depth colour for professional graphics work.",
      "You want the widest possible compatibility with no fallback.",
    ],
    technical: [
      {
        heading: "WebP has two very different modes",
        body: "WebP is a container for two codecs. Lossy WebP uses block-based prediction similar in spirit to a video codec and is the mode that produces the dramatic size savings on photographs. Lossless WebP preserves every pixel and is closer to PNG in behaviour, though it usually still produces a smaller file. Transparency works in both modes. Animated WebP can replace a GIF, but support in desktop editors is uneven, so keep the original frames if animation matters.",
      },
      {
        heading: "Why PNG is still the safe master",
        body: "PNG stores exact pixel values with no generation loss, which makes it a reliable working and archival format. It also supports higher bit depths and is readable by essentially every browser, image editor and operating system. WebP is excellent for delivery, but a lossy WebP is a dead end for editing: every additional save can add another round of compression. A practical workflow is to keep the PNG or layered source, then export WebP at the size and quality the page needs.",
      },
      {
        heading: "Delivery versus archive",
        body: "For a website, the best result is usually a modern delivery format plus a sensible fallback. That can mean a WebP or AVIF source with a JPG fallback for photographs, or a WebP with a PNG fallback for transparent graphics. PNG remains the right choice for a logo master, a screenshot that must stay pixel-exact, or a file that will be opened by a print shop. The format you publish is not necessarily the format you should archive.",
      },
    ],
    gotchas: [
      "Older versions of Safari and some desktop applications cannot open WebP. Check the tools your audience uses before making it the only format.",
      "Lossy WebP degrades if you edit and re-save repeatedly. Keep the PNG master and export once.",
      "Converting a lossy WebP back to PNG does not restore detail that was already discarded.",
      "Animated WebP is not supported by every image editor. Keep the source frames if you need to change the animation later.",
      "A transparent PNG converted to lossy WebP can develop faint halos around edges. Use lossless WebP or check the result closely.",
    ],
    steps: [
      "Open the Image Converter and drop in the PNG file.",
      "Choose WebP as the output format.",
      "Use lossy mode for photographs or lossless mode for graphics with text and transparency.",
      "Compare the result at 100% zoom, then download it and keep the PNG as your master.",
    ],
    toolSlugs: ["image-converter", "image-compressor", "image-resizer"],
    faqs: [
      {
        question: "Is WebP better than PNG?",
        answer:
          "For web delivery, usually yes: WebP is smaller at a comparable quality and supports transparency. For editing, archiving and maximum compatibility, PNG is the safer choice because it is lossless and universally supported.",
      },
      {
        question: "Does WebP support transparent backgrounds?",
        answer:
          "Yes. WebP supports an alpha channel in both lossy and lossless modes, so it can replace a transparent PNG on a website.",
      },
      {
        question: "Can I convert WebP back to PNG?",
        answer:
          "Yes. Converting WebP to PNG preserves the pixels you currently have, but it cannot restore detail that a lossy WebP already discarded. If you need a lossless master, keep the original PNG.",
      },
      {
        question: "Is WebP smaller than PNG for screenshots?",
        answer:
          "Often, but not always. Screenshots with flat colours and sharp text can compress very well in PNG. Test a representative image rather than assuming one format always wins.",
      },
      {
        question: "Which browsers support WebP?",
        answer:
          "All current major browsers support WebP. Very old versions of Safari and some legacy tools do not, which is why a fallback is still useful for broad audiences.",
      },
    ],
    related: ["png-vs-jpg", "webp-vs-jpg"],
    reviewed: "2026-11-12",
  },
  {
    slug: "webp-vs-jpg",
    a: {
      name: "WebP",
      summary:
        "A modern lossy or lossless format with transparency, animation and strong compression for the web.",
    },
    b: {
      name: "JPG",
      summary:
        "The universal lossy photo format, supported by virtually every browser, app and printer.",
    },
    verdict:
      "Choose WebP for web images when you control the delivery and want smaller files, especially if you need transparency. Choose JPG when you need the widest compatibility: email attachments, older software, print workflows and systems that still reject WebP. A common setup is WebP for modern browsers with a JPG fallback.",
    intro:
      "WebP and JPG are both lossy formats for photographs, so the choice is usually about size and compatibility rather than image quality. WebP typically produces a smaller file at the same visual quality and can also carry transparency, which JPG cannot. JPG remains the format that opens everywhere. This comparison explains when the size saving is worth the compatibility trade-off and how to convert without degrading the image more than necessary.",
    rows: [
      {
        label: "Compression",
        a: "Lossy or lossless",
        b: "Lossy only",
      },
      {
        label: "Transparency",
        a: "Yes",
        b: "No",
      },
      {
        label: "Animation",
        a: "Yes — animated WebP",
        b: "No",
      },
      {
        label: "File size at similar quality",
        a: "Usually 25-35% smaller than JPG",
        b: "Larger than WebP, smaller than PNG for photos",
      },
      {
        label: "Browser support",
        a: "All current browsers; older Safari versions lack full support",
        b: "Universal",
      },
      {
        label: "Photo quality",
        a: "Excellent at a well-chosen quality level",
        b: "Excellent at a well-chosen quality level",
      },
      {
        label: "Older software and print",
        a: "Uneven; some apps cannot open it",
        b: "Opens almost everywhere",
      },
      {
        label: "Re-saving",
        a: "Lossy WebP degrades on repeated saves",
        b: "Degrades on repeated saves",
      },
      {
        label: "Colour depth",
        a: "8-bit channels with alpha",
        b: "24-bit truecolour",
      },
      {
        label: "Best for",
        a: "Modern websites, apps, transparent photos",
        b: "Email, print, social uploads, universal sharing",
      },
    ],
    chooseA: [
      "You are delivering images on a website you control.",
      "You need a smaller file and can accept modern-browser support.",
      "The image needs transparency, which JPG cannot provide.",
      "You can serve a JPG fallback to older clients.",
    ],
    chooseB: [
      "You are sending the image by email or putting it in a document.",
      "The receiving software may not support newer formats.",
      "You are preparing a file for print or a photo lab.",
      "You want the simplest format that opens everywhere.",
    ],
    technical: [
      {
        heading: "Both are lossy, but WebP is more efficient",
        body: "At normal quality settings, both formats discard detail to reduce size. WebP's prediction and entropy coding are more modern, so it commonly reaches the same visual quality at a smaller file. The gap depends on the image: photographs with lots of texture benefit, while a simple graphic may show little difference. WebP can also switch to lossless mode or keep an alpha channel, which JPG cannot do at all.",
      },
      {
        heading: "Compatibility is the real trade-off",
        body: "JPG has decades of support behind it. It opens in browsers, phones, cameras, printers, office suites and just about any upload form. WebP is supported by all current major browsers, but older Safari versions and some desktop applications still struggle with it. If the file leaves your controlled web page, JPG is the lower-risk choice. If it stays on your site, WebP is usually the better delivery format.",
      },
      {
        heading: "A practical fallback strategy",
        body: "For a website, you can serve WebP to browsers that accept it and a JPG or PNG fallback to the rest. In practice, modern browser support is broad enough that many sites use WebP by default, but fallbacks still matter for email previews, social scrapers and third-party systems that fetch images. Keep one high-quality JPG or PNG master and generate the WebP delivery copy from it rather than converting back and forth.",
      },
    ],
    gotchas: [
      "JPG cannot store transparency. A transparent logo exported as JPG will get a solid background.",
      "Repeatedly saving a lossy WebP or JPG degrades quality. Convert once from the master.",
      "Some email clients and older desktop apps cannot preview WebP attachments.",
      "A very low WebP quality setting can produce smearing that is harder to notice on a small phone screen than on a desktop monitor.",
      "CMYK JPG files intended for print may look different in a browser, which assumes RGB.",
    ],
    steps: [
      "Open the Image Converter and load the JPG or WebP file.",
      "Choose the other format as the output.",
      "Pick a quality level and inspect the result at 100% zoom.",
      "Download the converted file and keep the original as the master.",
    ],
    toolSlugs: ["image-converter", "image-compressor", "image-resizer"],
    faqs: [
      {
        question: "Is WebP better quality than JPG?",
        answer:
          "At the same file size, WebP usually looks better; at the same visual quality, it is usually smaller. The difference is not magic, and a badly compressed file in either format will look poor.",
      },
      {
        question: "Can I use WebP for everything?",
        answer:
          "For a modern website, often yes. For email, print, older software and files that leave your controlled environment, JPG is still safer.",
      },
      {
        question: "Does WebP support transparency?",
        answer:
          "Yes. JPG does not. If you need a transparent image on the web, WebP or PNG is the right choice.",
      },
      {
        question: "Will converting JPG to WebP improve the image?",
        answer:
          "No. The detail already lost in the JPG cannot be restored. Converting can reduce the file size, but it cannot add quality.",
      },
      {
        question: "Which format should I upload to social media?",
        answer:
          "Check the platform's current guidance. Most accept JPG universally, and many now accept WebP. If you are unsure, JPG is the safer upload format.",
      },
    ],
    related: ["webp-vs-png", "png-vs-jpg"],
    reviewed: "2026-11-12",
  },
  {
    slug: "avif-vs-webp",
    a: {
      name: "AVIF",
      summary:
        "A next-generation image format based on AV1, with excellent compression, transparency and HDR support.",
    },
    b: {
      name: "WebP",
      summary:
        "A modern web image format with strong compression, transparency and animation, supported almost everywhere today.",
    },
    verdict:
      "Use AVIF when you want the smallest file at a given quality and can provide a fallback for older browsers. Use WebP when you want a single modern format with broader support, faster encoding and simpler tooling. For most sites, serving AVIF with a WebP or JPG fallback gives the best balance.",
    intro:
      "AVIF and WebP are both designed to make web images smaller than JPEG or PNG. AVIF is newer and generally compresses better, especially at low bitrates, but it is slower to encode and has less support in older software. WebP is the safer modern default. This comparison covers where each format wins, the browser and tooling caveats, and how to choose a fallback strategy that does not punish older devices.",
    rows: [
      {
        label: "Underlying codec",
        a: "AV1",
        b: "VP8 (lossy) or WebP lossless",
      },
      {
        label: "Compression efficiency",
        a: "Usually smaller than WebP at the same quality",
        b: "Better than JPEG, generally larger than AVIF",
      },
      {
        label: "Browser support",
        a: "Current Chrome, Firefox, Safari and Edge; older versions lack support",
        b: "All current browsers; older Safari versions are the main gap",
      },
      {
        label: "Transparency",
        a: "Yes",
        b: "Yes",
      },
      {
        label: "Animation",
        a: "Animated AVIF exists but support is limited",
        b: "Animated WebP is widely supported",
      },
      {
        label: "HDR and wide colour",
        a: "Yes — HDR and wide-gamut support",
        b: "Limited",
      },
      {
        label: "Encoding speed",
        a: "Slow, especially at high quality",
        b: "Fast",
      },
      {
        label: "Editing software",
        a: "Improving, but still limited in older editors",
        b: "Broad support in current tools",
      },
      {
        label: "File size for photos",
        a: "Smallest at comparable quality",
        b: "Small, but usually larger than AVIF",
      },
      {
        label: "Best for",
        a: "Modern image-heavy sites with fallbacks",
        b: "General web delivery with broad support",
      },
    ],
    chooseA: [
      "You want the smallest possible file for large photographic images.",
      "You control delivery and can serve a WebP or JPG fallback.",
      "You need HDR or wide-gamut images on the web.",
      "The extra encoding time is acceptable in your build pipeline.",
    ],
    chooseB: [
      "You want one modern format with the broadest current support.",
      "You need animation or faster encoding.",
      "Your image editor or CMS handles WebP more reliably than AVIF.",
      "You want a simpler fallback story for older devices.",
    ],
    technical: [
      {
        heading: "AVIF compresses harder, WebP encodes faster",
        body: "AVIF uses the AV1 video codec, which is very efficient at low bitrates and handles fine detail well. WebP uses older technology but is still a meaningful improvement over JPEG. In practice, AVIF often produces the smaller file at the same visual quality, while WebP encodes much faster and is easier to generate on the fly. For a large image library, AVIF's encoding cost can be significant even if the delivery saving is real.",
      },
      {
        heading: "Support and fallbacks",
        body: "WebP is supported by every current major browser and has been for years. AVIF is supported by current Chrome, Firefox, Safari and Edge, but older browsers and many desktop applications cannot open it. A robust delivery strategy uses the picture element with AVIF first, WebP second and JPG or PNG last. The browser chooses the first format it understands, so older clients never see a broken image.",
      },
      {
        heading: "Transparency, animation and HDR",
        body: "Both formats support transparency, which makes them suitable for logos and interface assets. WebP has broader support for animation, while animated AVIF support is still uneven. AVIF's advantage is HDR and wide-gamut content, where WebP has limited support. For ordinary opaque photographs, the decision usually comes down to size versus encoding cost and compatibility, not features.",
      },
    ],
    gotchas: [
      "AVIF encoding can be slow enough to change a build pipeline. Test the time on a representative batch.",
      "Older browsers and desktop editors may not open AVIF, so always provide a fallback if the file leaves your controlled page.",
      "Converting AVIF back to WebP or JPG does not restore detail already discarded.",
      "Animated AVIF is not as widely supported as animated WebP.",
      "A low-quality AVIF can look soft in a way that is hard to notice on a phone but obvious on a large display.",
    ],
    steps: [
      "Open the Image Converter and load the source image.",
      "Choose AVIF or WebP as the output format.",
      "Inspect the result at 100% zoom and compare the file size.",
      "Keep the original and serve the modern format with a fallback.",
    ],
    toolSlugs: ["image-converter", "image-compressor", "image-resizer"],
    faqs: [
      {
        question: "Is AVIF better than WebP?",
        answer:
          "AVIF usually produces smaller files at the same visual quality and supports HDR. WebP has broader compatibility and faster encoding. The best choice depends on whether size or compatibility matters more for your audience.",
      },
      {
        question: "Can I use AVIF on every browser?",
        answer:
          "Current major browsers support AVIF, but older versions and many desktop applications do not. Use a fallback if you need to support older devices or if the image is downloaded and opened outside a browser.",
      },
      {
        question: "Does AVIF support transparent backgrounds?",
        answer:
          "Yes. Both AVIF and WebP support alpha transparency, which makes them suitable for logos and interface graphics.",
      },
      {
        question: "Which format is better for a WordPress site?",
        answer:
          "It depends on your plugin and CDN support. Many modern setups can generate WebP automatically; AVIF support is improving but less universal. Test what your stack actually produces rather than assuming.",
      },
      {
        question: "Can I convert AVIF to WebP?",
        answer:
          "Yes. The converter will decode the AVIF and re-encode it as WebP, but the result cannot be better than the AVIF source. Keep the original if you need the best quality.",
      },
    ],
    related: ["webp-vs-png", "webp-vs-jpg", "png-vs-jpg"],
    reviewed: "2026-11-12",
  },
  {
    slug: "svg-vs-png",
    a: {
      name: "SVG",
      summary:
        "A vector format made of shapes and text, scalable to any size without losing sharpness.",
    },
    b: {
      name: "PNG",
      summary:
        "A lossless raster format with transparency, fixed pixels and universal support.",
    },
    verdict:
      "Use SVG for logos, icons and illustrations that need to stay sharp at any size. Use PNG for screenshots, photographs and raster exports, or when a platform does not accept SVG. If you need a PNG from an SVG, render it at the largest size you will actually use rather than upscaling a small PNG later.",
    intro:
      "SVG and PNG look similar in a browser, but they store completely different things. SVG describes shapes, paths and text as vectors; PNG stores a grid of pixels. That is why an SVG logo stays crisp on a billboard while a small PNG turns blurry when enlarged. This comparison covers where each format belongs, the font and rendering caveats in SVG, and how to rasterise an SVG cleanly.",
    rows: [
      {
        label: "Type",
        a: "Vector — paths, shapes and text",
        b: "Raster — a fixed pixel grid",
      },
      {
        label: "Scaling",
        a: "Sharp at any size",
        b: "Loses detail when enlarged",
      },
      {
        label: "File size",
        a: "Small for simple logos and icons",
        b: "Larger at high resolution",
      },
      {
        label: "Transparency",
        a: "Yes",
        b: "Yes",
      },
      {
        label: "Animation",
        a: "Yes, with CSS or SMIL",
        b: "No — APNG is a separate format",
      },
      {
        label: "Text",
        a: "Real text if fonts are available or outlined",
        b: "Rendered pixels",
      },
      {
        label: "Editing",
        a: "Editable in vector tools",
        b: "Editable pixel by pixel",
      },
      {
        label: "Browser support",
        a: "Universal for basic SVG",
        b: "Universal",
      },
      {
        label: "Photographs",
        a: "Not suitable",
        b: "Suitable for photos and screenshots",
      },
      {
        label: "Best for",
        a: "Logos, icons, diagrams, illustrations",
        b: "Screenshots, photos, raster exports",
      },
    ],
    chooseA: [
      "You need a logo or icon that stays sharp at every size.",
      "The artwork is made of shapes, paths and text.",
      "You want a small file for a simple illustration.",
      "You may need to edit the shapes later.",
    ],
    chooseB: [
      "The image is a screenshot, photograph or pixel-based artwork.",
      "The destination does not accept SVG.",
      "You need exact control over every pixel.",
      "You need a preview that renders consistently everywhere.",
    ],
    technical: [
      {
        heading: "Vectors versus pixels",
        body: "SVG describes an image mathematically: a circle has a centre and radius, a path has coordinates, and text has a font and size. The browser redraws it at the current resolution, so it stays sharp. PNG stores a grid of coloured pixels. Enlarging that grid means inventing pixels, which is why a small PNG looks soft on a large display. Neither is universally better; they store different kinds of information.",
      },
      {
        heading: "Fonts and text in SVG",
        body: "SVG can contain real text, but that text depends on the font being available on the viewer's device or embedded in the file. A logo that relies on a licensed font can render differently or fall back to a substitute. Designers often convert text to outlines before exporting a logo, which guarantees the appearance but makes the text harder to edit. Test the SVG in the browsers and operating systems your audience uses.",
      },
      {
        heading: "Rasterising an SVG",
        body: "When you need a PNG, render the SVG at the final pixel dimensions rather than converting a small PNG to a larger one. The renderer should preserve transparency and use a sensible background for formats without alpha. Complex SVG filters, blend modes and external resources may render differently across tools, so inspect the output at 100% zoom. Keep the SVG as the master and generate PNG exports only for the sizes you need.",
      },
    ],
    gotchas: [
      "SVG text may change appearance if the font is not embedded or installed.",
      "Complex filters, masks and blend modes can render differently across browsers.",
      "A simple SVG can be tiny, but a traced or embedded-raster SVG can be larger than a PNG.",
      "SVG files can contain scripts. Treat untrusted SVG like untrusted HTML and sanitise it before embedding.",
      "Rasterising at 1× and upscaling the PNG defeats the point of using a vector format.",
    ],
    steps: [
      "Open the Image Converter and load the SVG file.",
      "Choose PNG as the output format.",
      "Set the output dimensions to the largest size you need.",
      "Download the PNG and keep the SVG as the editable master.",
    ],
    toolSlugs: ["image-converter", "favicon-generator", "image-resizer"],
    faqs: [
      {
        question: "Is SVG better than PNG?",
        answer:
          "For logos, icons and illustrations, SVG is usually better because it scales without losing sharpness. For screenshots, photographs and pixel-exact images, PNG is the right format.",
      },
      {
        question: "Can I convert SVG to PNG?",
        answer:
          "Yes. Render the SVG at the final pixel size and keep the original SVG as the master. Avoid converting a small PNG back to SVG; that does not create true vectors.",
      },
      {
        question: "Why does my SVG look different in another browser?",
        answer:
          "Fonts, filters, masks and external resources can be rendered differently. Text that relies on an unavailable font is a common cause. Convert text to outlines or embed the font for critical artwork.",
      },
      {
        question: "Is SVG safe to upload?",
        answer:
          "SVG is XML and can contain scripts and external references. Sanitise untrusted SVG before rendering or embedding it, just as you would with untrusted HTML.",
      },
      {
        question: "Does PNG support transparency?",
        answer:
          "Yes. PNG has an alpha channel, which is one reason it is a good raster export for logos and interface graphics.",
      },
    ],
    related: ["png-vs-jpg", "webp-vs-png"],
    reviewed: "2026-11-12",
  },
  {
    slug: "heic-vs-jpg",
    a: {
      name: "HEIC",
      summary:
        "Apple's efficient HEIF image format, using HEVC compression for smaller photos from iPhone and iPad.",
    },
    b: {
      name: "JPG",
      summary:
        "The universal lossy photo format supported by virtually every browser, app and printer.",
    },
    verdict:
      "Keep HEIC if you are inside the Apple ecosystem and want the smallest photo files. Convert to JPG when you need the image to open everywhere: websites, Windows apps, email, Android and most upload forms. Convert once from the original rather than repeatedly re-saving.",
    intro:
      "HEIC is the default photo format on many Apple devices. It stores high-quality images in less space than JPG, which is great for a camera roll and less great for sharing. Many browsers, Windows applications and web forms still do not decode HEIC. This comparison covers the compatibility gap, the conversion caveats and how to choose a fallback format without losing more quality than necessary.",
    rows: [
      {
        label: "Compression",
        a: "HEVC-based HEIF, efficient",
        b: "Lossy JPEG, widely supported",
      },
      {
        label: "Typical size",
        a: "Smaller than JPG at similar quality",
        b: "Larger than HEIC at similar quality",
      },
      {
        label: "Browser support",
        a: "Limited; Safari handles it, many other browsers do not",
        b: "Universal",
      },
      {
        label: "Apple ecosystem",
        a: "Native on iPhone, iPad and macOS",
        b: "Supported but not the default",
      },
      {
        label: "Windows and Android",
        a: "Needs extra codecs or conversion",
        b: "Universal",
      },
      {
        label: "Transparency",
        a: "Possible in HEIF, but not the common use case",
        b: "No",
      },
      {
        label: "Metadata",
        a: "Rich Apple metadata and sometimes Live Photo data",
        b: "EXIF, GPS and camera metadata",
      },
      {
        label: "Editing",
        a: "Supported by Apple and some newer editors",
        b: "Supported almost everywhere",
      },
      {
        label: "Best for",
        a: "iPhone photo libraries and Apple-only workflows",
        b: "Sharing, web, print and cross-platform use",
      },
    ],
    chooseA: [
      "You are storing photos inside the Apple ecosystem.",
      "You want the smallest file from an iPhone capture.",
      "Every app in your workflow supports HEIC.",
      "You are keeping the original for later editing.",
    ],
    chooseB: [
      "You need the image to open on Windows, Android or the web.",
      "You are uploading to a form or service that rejects HEIC.",
      "You want the widest compatibility with no extra software.",
      "You need to email or print the photo.",
    ],
    technical: [
      {
        heading: "HEIC is a container, not just one compression",
        body: "HEIC is based on the HEIF container and typically uses HEVC to compress the image. It can store still images, sequences and metadata, which is why an iPhone photo may carry more than a simple pixel grid. JPG is a much simpler format with a single well-understood compression scheme. The extra structure in HEIC is useful on Apple devices but is often the reason other software cannot open it.",
      },
      {
        heading: "Compatibility is the deciding factor",
        body: "Safari and Apple's operating systems can decode HEIC. Chrome, Firefox and many Windows applications rely on the operating system or a separate codec. A web page cannot assume that a HEIC file will render. If the image is going to a browser, a CMS, an email client or a client on Windows, JPG or WebP is the safer delivery format.",
      },
      {
        heading: "Convert from the original",
        body: "A HEIC file is already lossy. Converting it to JPG adds another lossy step, and converting the JPG again compounds the damage. Convert once from the original HEIC to the final JPG or WebP, keep the HEIC as the master, and avoid repeated round trips. If the original is in iCloud, export the full-resolution file rather than a preview.",
      },
    ],
    gotchas: [
      "Many browsers cannot display HEIC even if the operating system can.",
      "Converting HEIC to JPG is another lossy step; keep the original master.",
      "Live Photos include a video component that a simple conversion may drop.",
      "Some online converters upload the photo; use a local tool for personal images.",
      "Renaming a HEIC file to .jpg does not change the format.",
    ],
    steps: [
      "Open the Image Converter and load the HEIC file if your browser can decode it.",
      "Choose JPG or WebP as the output format.",
      "Inspect the result and confirm the dimensions and orientation.",
      "Keep the HEIC original and share the converted copy.",
    ],
    toolSlugs: ["image-converter", "image-compressor", "image-resizer"],
    faqs: [
      {
        question: "Is HEIC better than JPG?",
        answer:
          "HEIC usually produces a smaller file at similar quality, but JPG is far more compatible. For sharing and web use, JPG or WebP is usually the safer choice.",
      },
      {
        question: "Why won't my browser open a HEIC file?",
        answer:
          "HEIC support depends on the browser and operating system. Safari handles it; many other browsers do not. Convert to JPG or WebP for web use.",
      },
      {
        question: "Does converting HEIC to JPG reduce quality?",
        answer:
          "Yes, slightly. HEIC is already lossy, and JPG adds another lossy compression step. Convert once from the original and keep the HEIC as the master.",
      },
      {
        question: "Can I convert HEIC on Windows?",
        answer:
          "You may need a HEIC codec or a dedicated converter. A local converter is preferable for private photos; check whether a web tool uploads the image.",
      },
    ],
    related: ["png-vs-jpg", "webp-vs-jpg"],
    reviewed: "2026-11-12",
  },
  {
    slug: "gif-vs-webp",
    a: {
      name: "GIF",
      summary:
        "A legacy animated image format with a 256-colour limit and universal support.",
    },
    b: {
      name: "WebP",
      summary:
        "A modern format that supports animation, transparency and better compression.",
    },
    verdict:
      "Use WebP for new animations on the web when browser support is acceptable. Use GIF when you need the widest compatibility or the destination only accepts GIF. For video-like clips, MP4 is often smaller and smoother than either animated format.",
    intro:
      "GIF is the format people still use for short loops, but it is old and limited: 256 colours per frame, large files and no audio. WebP supports animation with better compression and full colour, and every current major browser supports it. The catch is that some upload forms, chat apps and older editors still expect GIF. This comparison explains when the smaller modern format is worth it.",
    rows: [
      {
        label: "Animation",
        a: "Yes",
        b: "Yes — animated WebP",
      },
      {
        label: "Colours",
        a: "256 per frame",
        b: "24-bit colour",
      },
      {
        label: "Transparency",
        a: "Yes, with hard edges",
        b: "Yes, with alpha",
      },
      {
        label: "Compression",
        a: "Inefficient for long animations",
        b: "Usually much smaller",
      },
      {
        label: "Browser support",
        a: "Universal",
        b: "All current browsers",
      },
      {
        label: "Audio",
        a: "No",
        b: "No",
      },
      {
        label: "Editing tools",
        a: "Broad",
        b: "Improving, but some editors still lack animated WebP",
      },
      {
        label: "Best for",
        a: "Legacy compatibility and simple loops",
        b: "Modern web animations and smaller files",
      },
    ],
    chooseA: [
      "The destination only accepts GIF.",
      "You need the widest possible compatibility.",
      "The animation is short and uses few colours.",
      "You are working with an older editor that supports GIF only.",
    ],
    chooseB: [
      "You are publishing on a modern website.",
      "The animation has gradients or many colours.",
      "File size matters.",
      "You can provide a fallback for older clients.",
    ],
    technical: [
      {
        heading: "The 256-colour limit",
        body: "GIF stores a palette of at most 256 colours per frame. Photographic gradients and smooth shadows band badly. WebP supports 24-bit colour, so gradients and detailed frames look closer to the source. That alone can make WebP visibly better for screen recordings, product demos and short video loops.",
      },
      {
        heading: "Compression and file size",
        body: "GIF uses a simple lossless compression scheme that is not designed for long animations. WebP uses more modern encoding and usually produces a much smaller file, especially for longer or more detailed loops. For anything over a few seconds, consider MP4 or WebM instead: video codecs are far more efficient than either animated image format.",
      },
      {
        heading: "Browser and tool support",
        body: "GIF is universal. Animated WebP is supported by all current major browsers, but some chat apps, upload forms and older image editors still do not handle it, and an older browser may render only the first frame. If the animation leaves your controlled page, test the destination first. Keep the source frames or the original video so you can re-export later.",
      },
    ],
    gotchas: [
      "GIF's 256-colour palette causes banding on gradients and photos.",
      "Animated WebP is not supported by every chat app or upload form.",
      "Some browser-based GIF converters only export the first frame or a still WebP.",
      "GIF and WebP are poor choices for long video; use MP4 or WebM.",
      "Converting a GIF to WebP can drop timing or transparency if the tool is basic.",
    ],
    steps: [
      "Open the Image Converter and load a GIF for a still-frame conversion.",
      "Choose WebP as the output format.",
      "For animation, use a dedicated animated WebP encoder and verify the timing.",
      "Keep the original GIF or video source so you can re-export for other platforms.",
    ],
    toolSlugs: ["image-converter", "video-to-gif", "image-compressor"],
    faqs: [
      {
        question: "Is WebP better than GIF?",
        answer:
          "For web animations, usually yes: WebP supports more colours and compresses better. GIF is still more universally accepted by older apps and upload forms.",
      },
      {
        question: "Does WebP support animation?",
        answer:
          "Yes, animated WebP is supported by all current major browsers. Support in chat apps and older editors is less consistent.",
      },
      {
        question: "Can I convert an animated GIF to WebP in the browser?",
        answer:
          "Only if the tool explicitly handles animation. A basic canvas converter may process the first frame only. Check the output before publishing.",
      },
      {
        question: "What is smaller than GIF for animations?",
        answer:
          "Animated WebP is usually smaller. For longer clips, MP4 or WebM is much smaller and smoother than either animated image format.",
      },
    ],
    related: ["webp-vs-png", "webp-vs-jpg"],
    reviewed: "2026-11-12",
  },
  {
    slug: "ico-vs-png",
    a: {
      name: "ICO",
      summary:
        "A Windows icon container that can hold multiple sizes, including small favicon resolutions.",
    },
    b: {
      name: "PNG",
      summary:
        "A lossless image format with transparency, used for modern favicons, app icons and web graphics.",
    },
    verdict:
      "Use ICO for the classic favicon.ico fallback and Windows application icons. Use PNG for modern browser favicons, Apple touch icons and PWA icons. A practical icon set includes both: an ICO with small sizes plus PNGs at the larger sizes.",
    intro:
      "ICO and PNG are both used for icons, but they serve different parts of the ecosystem. ICO is a container that can bundle several sizes for Windows and legacy favicon support. PNG is a single image with transparency and broad support. Modern browsers often prefer PNG or SVG, while an ICO file remains the safe fallback for the tab icon. This comparison explains what to generate and why.",
    rows: [
      {
        label: "Type",
        a: "Icon container with multiple images",
        b: "Single raster image",
      },
      {
        label: "Typical sizes",
        a: "16, 32, 48, 256 px bundled together",
        b: "One size per file, often 180–512 px",
      },
      {
        label: "Transparency",
        a: "Yes",
        b: "Yes, with alpha",
      },
      {
        label: "Browser favicon",
        a: "Classic fallback, widely supported",
        b: "Supported by modern browsers",
      },
      {
        label: "Apple touch icon",
        a: "Not the usual format",
        b: "Yes",
      },
      {
        label: "PWA and app icons",
        a: "Not typical",
        b: "Yes",
      },
      {
        label: "Editing",
        a: "Requires an icon-aware editor",
        b: "Supported almost everywhere",
      },
      {
        label: "Best for",
        a: "favicon.ico and Windows icon files",
        b: "Modern favicons, touch icons and PWA icons",
      },
    ],
    chooseA: [
      "You need a favicon.ico fallback for older browsers.",
      "You are producing a Windows application icon.",
      "You want several small sizes in one file.",
      "Your deployment expects an .ico file.",
    ],
    chooseB: [
      "You need a modern favicon or Apple touch icon.",
      "You are generating PWA or app icons.",
      "You want a transparent image at a specific size.",
      "You are using the image as a normal web graphic.",
    ],
    technical: [
      {
        heading: "ICO is a container",
        body: "An ICO file can contain multiple images at different sizes and colour depths. Windows and browsers pick the closest match. That is useful for a favicon that appears in a 16px tab and a larger shortcut. PNG is a single image; if you need several sizes, you create several PNG files or use a manifest that references them.",
      },
      {
        heading: "Modern icon workflows",
        body: "A typical web icon set includes favicon.ico for legacy support, a 32px PNG or SVG for modern tabs, a 180px Apple touch icon, and 192px and 512px PNGs for a PWA manifest. The exact list depends on the platforms you support. Generating all of them from one square source keeps the artwork consistent.",
      },
      {
        heading: "Transparency and padding",
        body: "Both formats support transparency, but small icons need generous padding so the mark does not touch the edges. A logo that looks fine at 512px can become an unreadable blob at 16px. Test the smallest size, simplify detail if necessary, and keep the source artwork separate from the generated icon set.",
      },
    ],
    gotchas: [
      "A single large PNG is not a complete favicon set.",
      "A 16px icon needs a simpler design than a 512px app icon.",
      "Some platforms cache favicons aggressively; verify after deploying.",
      "ICO files can bundle sizes that look inconsistent if generated from different artwork.",
      "Apple touch icons should not rely on transparency in the same way as browser favicons.",
    ],
    steps: [
      "Open the Favicon Generator and upload a square source image.",
      "Generate the ICO and PNG sizes you need.",
      "Add the icons to your site and reference them in the document head.",
      "Check the smallest tab size and the installed app icon on a real device.",
    ],
    toolSlugs: ["favicon-generator", "image-converter", "image-resizer"],
    faqs: [
      {
        question: "Do I need both ICO and PNG favicons?",
        answer:
          "A practical set includes both. ICO provides a legacy fallback, while PNG and SVG cover modern browsers and app icons.",
      },
      {
        question: "What size should a favicon be?",
        answer:
          "Include at least 16px, 32px and 48px sizes, plus a 180px Apple touch icon and 192/512px PWA icons if you support installation.",
      },
      {
        question: "Can I use a PNG as favicon.ico?",
        answer:
          "Some browsers accept a PNG named favicon.ico, but the file is still a PNG. For reliable legacy support, generate a real ICO container.",
      },
      {
        question: "Why does my favicon look blurry?",
        answer:
          "The browser may be scaling a large image down, or the icon may lack a size that matches the display. Generate a dedicated small size with simplified detail.",
      },
    ],
    related: ["svg-vs-png", "png-vs-jpg"],
    reviewed: "2026-11-12",
  },
];
