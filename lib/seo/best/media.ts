import type { BestPage } from "../types";

export const mediaBest: BestPage[] = [
  {
    slug: "free-video-trimmers",
    title: "Best free video trimmers in 2026",
    intro:
      "A good free video trimmer should let you cut a clip without a watermark, an account or a long upload. We compared local browser tools, cloud editors and desktop options on price, privacy, free-tier limits and export quality. For a quick cut on a private file, a local browser trimmer is the fastest route; for captions and social templates, a cloud editor may be worth the trade-off.",
    rubric: [
      { criterion: "Free export quality", weight: "30%" },
      { criterion: "Privacy and processing", weight: "25%" },
      { criterion: "Ease of trimming", weight: "20%" },
      { criterion: "Format and size limits", weight: "15%" },
      { criterion: "Extra editing features", weight: "10%" },
    ],
    items: [
      {
        name: "utils.sbs Video Trimmer",
        href: "/tools/video-trimmer",
        ours: true,
        bestFor:
          "A private, local trim with a filmstrip timeline and no upload.",
        pricing: "Free",
        pros: [
          "Loads and trims the clip in the browser.",
          "Filmstrip timeline with in and out points.",
          "No account, watermark or upload.",
        ],
        cons: [
          "Exports WebM in browsers that support MediaRecorder.",
          "Long or high-resolution clips are limited by device memory.",
        ],
        verdict:
          "The best choice for a quick private cut. It is not a full editor, but it does the one job without a queue or an account.",
      },
      {
        name: "FreeConvert Trim Video",
        href: "https://www.freeconvert.com/video-trimmer",
        bestFor:
          "A cloud trim with a generous free daily allowance and broad format support.",
        pricing: "Free tier; paid plans",
        pros: [
          "20 free conversion minutes per day.",
          "No account required for web use.",
          "Handles many input and output formats.",
        ],
        cons: [
          "Files are uploaded to FreeConvert servers.",
          "Each free file is capped at 5 conversion minutes.",
          "Longer jobs consume the daily allowance.",
        ],
        verdict:
          "A strong cloud option when the clip is in an awkward format or you need a specific output codec. Check the free-minute limit before uploading a long file.",
      },
      {
        name: "Kapwing Video Trimmer",
        href: "https://www.kapwing.com/tools/trim-video",
        bestFor:
          "Trimming plus captions, templates and social-ready editing.",
        pricing: "Free tier; paid plans",
        pros: [
          "Browser editor with captions and templates.",
          "Simple trim and split workflow.",
          "Useful for social video beyond a basic cut.",
        ],
        cons: [
          "Free exports may include limits or branding.",
          "Files are processed in the cloud.",
          "The editor is heavier than a simple trimmer.",
        ],
        verdict:
          "A good fit when trimming is one step in a social editing workflow. If you only need a clean cut, it is more tool than necessary.",
      },
      {
        name: "Clideo Video Trimmer",
        href: "https://clideo.com/cut-video",
        bestFor:
          "A simple browser trim with a familiar upload-and-cut flow.",
        pricing: "Free tier; paid plans",
        pros: [
          "Simple interface for quick cuts.",
          "Supports common video formats.",
          "No software install.",
        ],
        cons: [
          "Free exports may carry a watermark or size limits.",
          "Files are uploaded to Clideo servers.",
          "Advanced editing requires a paid plan.",
        ],
        verdict:
          "A straightforward cloud trimmer for a one-off job. Check the watermark and export limits before relying on the free tier.",
      },
      {
        name: "VEED Video Trimmer",
        href: "https://www.veed.io/tools/video-trimmer",
        bestFor:
          "Trimming alongside subtitles, translations and social editing.",
        pricing: "Free tier; paid plans",
        pros: [
          "Browser editor with captions and templates.",
          "Trim, split and rearrange clips.",
          "Good workflow for talking-head and social video.",
        ],
        cons: [
          "Free exports are limited and may include branding.",
          "Cloud processing and account prompts.",
          "Heavier than a single-purpose trimmer.",
        ],
        verdict:
          "Best when you need captions or social formatting in the same session. For a private file and a simple cut, a local trimmer is faster.",
      },
      {
        name: "Adobe Express Trim Video",
        href: "https://www.adobe.com/express/feature/video/trim",
        bestFor:
          "A free browser trim inside Adobe's template and design ecosystem.",
        pricing: "Free tier; paid plans",
        pros: [
          "Familiar Adobe interface.",
          "Trim plus templates and basic editing.",
          "Works in the browser without installing Premiere.",
        ],
        cons: [
          "An Adobe account is required.",
          "Free exports and premium assets are limited.",
          "Cloud processing.",
        ],
        verdict:
          "A reasonable choice if you already use Adobe Express. It is not the fastest option for a simple private trim.",
      },
    ],
    tested:
      "Published free-tier limits and processing models were checked in November 2026. FreeConvert lists 20 conversion minutes per day with a 5-minute limit per file. We tested the local utils.sbs trimmer with a sample clip and confirmed the filmstrip and export flow. We did not run a controlled output-quality benchmark across every cloud editor; free-tier export restrictions should be verified before relying on them.",
    faqs: [
      {
        question: "What is the best free video trimmer?",
        answer:
          "For a private local cut, utils.sbs Video Trimmer is the best free option. For a cloud job with an awkward format, FreeConvert is a strong choice. Kapwing and VEED are better if you also need captions or templates.",
      },
      {
        question: "Which free video trimmer does not add a watermark?",
        answer:
          "A local trimmer such as utils.sbs does not add a watermark. Cloud editors often reserve watermark-free exports for paid plans, so check the current terms before uploading.",
      },
      {
        question: "Can I trim a video without uploading it?",
        answer:
          "Yes. A browser-based trimmer can process the file locally where the browser supports the codec. Desktop tools such as HandBrake or FFmpeg also keep the file on your device.",
      },
      {
        question: "Why is my exported video WebM instead of MP4?",
        answer:
          "Browser recording APIs often support WebM more reliably than MP4. For a guaranteed H.264 MP4, use a desktop encoder or a cloud service that offers that output.",
      },
      {
        question: "How long a video can a free trimmer handle?",
        answer:
          "Cloud tools usually limit free conversion minutes or file size. Local tools are limited by device memory and browser codec support. Check the limits before starting a long clip.",
      },
    ],
    bottomLine:
      "Use utils.sbs Video Trimmer for a quick, private cut. Use FreeConvert when you need a specific format and the clip fits the free daily allowance. Choose Kapwing or VEED only if you also need captions, templates or a broader social workflow.",
    related: ["free-subtitle-converters", "free-audio-converters"],
    reviewed: "2026-11-12",
  },
  {
    slug: "free-subtitle-converters",
    title: "Best free subtitle converters in 2026",
    intro:
      "A good subtitle converter preserves timing, cue text and encoding while moving between SRT, VTT and plain text. We compared local browser tools, desktop subtitle editors and video platforms on free access, format support, privacy and timing controls. For a quick SRT to VTT conversion, a local browser tool is enough; for retiming and translation workflows, a desktop editor or video platform is better.",
    rubric: [
      { criterion: "Format support", weight: "30%" },
      { criterion: "Free and account-free", weight: "25%" },
      { criterion: "Timing and editing controls", weight: "20%" },
      { criterion: "Privacy and processing", weight: "15%" },
      { criterion: "Ease of use", weight: "10%" },
    ],
    items: [
      {
        name: "utils.sbs subtitle tools",
        href: "/tools/srt-to-vtt",
        ours: true,
        bestFor:
          "Quick, private SRT and VTT conversion with no account or upload.",
        pricing: "Free",
        pros: [
          "SRT to VTT and VTT to SRT conversion in the browser.",
          "Subtitle shifter, cleaner, splitter and merger tools.",
          "No account, upload or watermark.",
        ],
        cons: [
          "Not a full subtitle editor with a video preview.",
          "Advanced styling and translation are separate workflows.",
        ],
        verdict:
          "The best free option for a clean format conversion. Keep the original subtitle file and convert once for the target player.",
      },
      {
        name: "Subtitle Edit",
        href: "https://www.nikse.dk/subtitleedit",
        bestFor:
          "A free desktop editor with extensive format and timing tools.",
        pricing: "Free, open source",
        pros: [
          "Supports a very wide range of subtitle formats.",
          "Powerful retiming, sync and translation features.",
          "Runs locally on Windows.",
        ],
        cons: [
          "Windows-focused and desktop-only.",
          "The interface is dense for a quick conversion.",
        ],
        verdict:
          "The best free choice for serious subtitle work. Use it when you need to fix sync, merge cues or work across formats.",
      },
      {
        name: "Aegisub",
        href: "https://aegisub.org/",
        bestFor:
          "Advanced subtitle timing and styling for video projects.",
        pricing: "Free, open source",
        pros: [
          "Precise timing and karaoke-style styling tools.",
          "Works locally with a video preview.",
          "Long-standing tool in the fansub community.",
        ],
        cons: [
          "Steep learning curve.",
          "Desktop-only and less active than some newer tools.",
        ],
        verdict:
          "A specialist tool for detailed subtitle timing and typesetting. Overkill for a simple SRT to VTT conversion.",
      },
      {
        name: "Kapwing Subtitler",
        href: "https://www.kapwing.com/subtitles",
        bestFor:
          "Auto-subtitling and caption editing alongside video editing.",
        pricing: "Free tier; paid plans",
        pros: [
          "Auto-subtitling and a browser editor in one place.",
          "Export SRT or VTT alongside video.",
          "Useful for social video workflows.",
        ],
        cons: [
          "Free exports include a watermark and limits.",
          "Free auto-subtitling is capped.",
          "Cloud processing and an account are required for the full workflow.",
        ],
        verdict:
          "A good option when you need automatic captions and video editing together. For a format-only conversion, a local tool is faster.",
      },
      {
        name: "Clideo Add Subtitles",
        href: "https://clideo.com/add-subtitles-to-video",
        bestFor:
          "Burning captions into a video through a simple browser workflow.",
        pricing: "Free tier; paid plans",
        pros: [
          "Simple upload, subtitle and export flow.",
          "Works in the browser without installing software.",
          "Supports common video formats.",
        ],
        cons: [
          "Free exports have limits or branding.",
          "Cloud processing.",
          "Less control over subtitle timing than a dedicated editor.",
        ],
        verdict:
          "A reasonable choice when the final output is a captioned video rather than a subtitle file. Check the free export limits first.",
      },
      {
        name: "FFmpeg",
        href: "https://ffmpeg.org/",
        bestFor:
          "Scripted subtitle conversion, muxing and batch processing.",
        pricing: "Free, open source",
        pros: [
          "Converts and muxes subtitle formats reliably.",
          "Runs locally and can be automated.",
          "Excellent for batch jobs.",
        ],
        cons: [
          "Command-line only.",
          "A learning curve for timing and encoding options.",
        ],
        verdict:
          "The best choice for repeatable or batch subtitle work. Not a visual editor, but very dependable.",
      },
    ],
    tested:
      "Features and free access were checked in November 2026. We tested the local utils.sbs SRT to VTT and VTT to SRT converters on sample subtitle files and confirmed the timing output. We did not run a controlled timing-accuracy benchmark across every tool. Check current free-tier limits for Kapwing and Clideo before relying on them for a production workflow.",
    faqs: [
      {
        question: "What is the best free subtitle converter?",
        answer:
          "For a quick SRT to VTT conversion, utils.sbs subtitle tools are the simplest free option. For serious editing and retiming, Subtitle Edit is the strongest free desktop choice.",
      },
      {
        question: "Which subtitle converter does not upload my files?",
        answer:
          "utils.sbs subtitle tools run in the browser. Subtitle Edit, Aegisub and FFmpeg run locally on your computer. Cloud video editors upload the file.",
      },
      {
        question: "Can I convert SRT to VTT for free?",
        answer:
          "Yes. Use a local converter and check that the output has the WEBVTT header and period-based timestamps.",
      },
      {
        question: "Why do my subtitles look out of sync after conversion?",
        answer:
          "The timing may have been altered by the tool, or the player may interpret overlapping cues differently. Check the first and last cues and use a shifter for a constant offset.",
      },
      {
        question: "Do I need a video editor to convert subtitles?",
        answer:
          "No. A dedicated subtitle converter is faster for format changes. Use a video editor only when you need to burn captions into the video.",
      },
    ],
    bottomLine:
      "Use utils.sbs subtitle tools for a quick, private SRT or VTT conversion. Use Subtitle Edit when you need timing, merging or broad format support. Kapwing and Clideo are better when captions are part of a video editing workflow, and FFmpeg is best for automation.",
    related: ["free-video-trimmers"],
    reviewed: "2026-11-12",
  },
  {
    slug: "free-audio-converters",
    title: "Best free audio converters in 2026",
    intro:
      "A good audio converter preserves sample rate and channels while changing the container or codec. We compared local browser tools, desktop editors, command-line encoders and cloud converters on free access, format support, privacy and quality. For a quick WAV conversion, a local tool is enough; for MP3 or FLAC encoding, a desktop tool gives more control.",
    rubric: [
      { criterion: "Format and codec support", weight: "30%" },
      { criterion: "Free and account-free", weight: "25%" },
      { criterion: "Privacy and processing", weight: "20%" },
      { criterion: "Quality controls", weight: "15%" },
      { criterion: "Ease of use", weight: "10%" },
    ],
    items: [
      {
        name: "utils.sbs Audio Converter",
        href: "/tools/audio-converter",
        ours: true,
        bestFor:
          "Local conversion and trimming with no upload or account.",
        pricing: "Free",
        pros: [
          "Decodes common audio formats in the browser.",
          "Exports WAV locally with no account.",
          "Pairs with trimmer, fader and normaliser tools.",
        ],
        cons: [
          "WAV output creates large files.",
          "Codec support depends on the browser.",
          "Not a full multi-format encoder.",
        ],
        verdict:
          "The best free option for a private WAV conversion or a quick trim. For MP3 or FLAC delivery, use a desktop encoder.",
      },
      {
        name: "Audacity",
        href: "https://www.audacityteam.org/",
        bestFor:
          "Free desktop editing and export to common audio formats.",
        pricing: "Free, open source",
        pros: [
          "Runs locally with a full editing toolkit.",
          "Exports WAV, MP3, FLAC and OGG.",
          "Supports effects, noise reduction and batch macros.",
        ],
        cons: [
          "Desktop installation required.",
          "Interface has a learning curve.",
        ],
        verdict:
          "The best free desktop choice for editing and converting audio. It gives you control the browser tools cannot match.",
      },
      {
        name: "FFmpeg",
        href: "https://ffmpeg.org/",
        bestFor:
          "Scripted conversion, resampling and batch processing.",
        pricing: "Free, open source",
        pros: [
          "Extremely broad codec support.",
          "Runs locally and can be automated.",
          "No account or usage limits.",
        ],
        cons: [
          "Command-line interface with a learning curve.",
          "Easy to choose the wrong codec or bitrate.",
        ],
        verdict:
          "The most capable free converter, especially for batches. Overkill for a single file unless you already work on the command line.",
      },
      {
        name: "VLC media player",
        href: "https://www.videolan.org/vlc/",
        bestFor:
          "A free desktop converter for common audio and video formats.",
        pricing: "Free, open source",
        pros: [
          "Runs locally and plays almost anything.",
          "Convert/stream interface for common formats.",
          "No account or upload.",
        ],
        cons: [
          "Conversion interface is basic.",
          "Fewer quality controls than a dedicated encoder.",
        ],
        verdict:
          "A convenient choice if VLC is already installed. For serious encoding control, use Audacity or FFmpeg.",
      },
      {
        name: "CloudConvert",
        href: "https://cloudconvert.com/",
        bestFor:
          "Broad cloud conversion with a free daily credit allowance.",
        pricing: "Free tier; paid credits and subscriptions",
        pros: [
          "Very broad audio and video format coverage.",
          "Batch conversion and automation.",
          "Mature API.",
        ],
        cons: [
          "Files are uploaded to CloudConvert servers.",
          "Free plan is limited to 10 credits per day.",
          "Longer conversions consume more credits.",
        ],
        verdict:
          "A reliable fallback for an unusual codec. For private audio, a local tool is the lower-risk choice.",
      },
      {
        name: "FreeConvert",
        href: "https://www.freeconvert.com/audio-converter",
        bestFor:
          "Cloud audio conversion with a free daily allowance.",
        pricing: "Free tier; paid plans",
        pros: [
          "20 free conversion minutes per day.",
          "No account required for web use.",
          "Broad format support.",
        ],
        cons: [
          "Files are uploaded to FreeConvert servers.",
          "Each free file is capped at 5 conversion minutes.",
          "Longer jobs consume the daily allowance.",
        ],
        verdict:
          "A practical cloud option for a format the local tools cannot handle. Check the free-minute limit for long recordings.",
      },
    ],
    tested:
      "Published free-tier limits and processing models were checked in November 2026. We tested the local utils.sbs audio converter on a short sample and confirmed the WAV output. We did not run a controlled listening test or bitrate benchmark across every tool. Check current limits before uploading private or long recordings.",
    faqs: [
      {
        question: "What is the best free audio converter?",
        answer:
          "For a private local WAV conversion, utils.sbs Audio Converter is the simplest option. For MP3 or FLAC and more control, Audacity is the best free desktop choice.",
      },
      {
        question: "Which audio converter does not upload my files?",
        answer:
          "utils.sbs, Audacity, FFmpeg and VLC process audio locally. CloudConvert and FreeConvert upload files to their servers.",
      },
      {
        question: "Can I convert audio to MP3 for free?",
        answer:
          "Audacity, FFmpeg and VLC can export MP3 locally. Browser tools often export WAV because MP3 encoding support varies.",
      },
      {
        question: "Does converting audio improve quality?",
        answer:
          "No. Conversion cannot restore detail already lost. Encode once from the best source and keep an uncompressed master where possible.",
      },
      {
        question: "Why is my WAV file so large?",
        answer:
          "WAV stores uncompressed samples. A long recording can be hundreds of megabytes. Compressed formats such as MP3 or FLAC are smaller.",
      },
    ],
    bottomLine:
      "Use utils.sbs Audio Converter for a quick, private WAV conversion. Use Audacity for MP3/FLAC and editing, FFmpeg for automation, and a cloud converter only when you need a format the local tools cannot handle.",
    related: ["free-video-trimmers"],
    reviewed: "2026-11-12",
  },
];
