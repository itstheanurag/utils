import type { FormatComparison } from "../types";
export const mediaComparisons: FormatComparison[] = [
  {
    slug: "srt-vs-vtt",
    a: {
      name: "SRT",
      summary:
        "The simple, widely supported subtitle format used by editors, players and video platforms.",
    },
    b: {
      name: "VTT",
      summary:
        "WebVTT, the browser video caption format with cue settings, styling hooks and a required header.",
    },
    verdict:
      "Use SRT for video editors, YouTube uploads and legacy tools that expect the simplest possible subtitle file. Use VTT for HTML5 video and any workflow that needs cue positioning, styling or WebVTT-specific metadata. Converting SRT to VTT is mostly a header and a decimal-separator change, which is why it is a safe default for the web.",
    intro:
      "SRT and VTT carry the same basic idea: a sequence of timed text cues. SRT predates the web and is supported almost everywhere; VTT is the format browsers expect for native video captions. The files look similar enough that people assume they are interchangeable, but the timing syntax, header and styling support differ. This comparison covers the conversion details and the cases where a simple find-and-replace is not enough.",
    rows: [
      {
        label: "Standard",
        a: "De facto format with no formal specification",
        b: "W3C WebVTT specification",
      },
      {
        label: "File extension",
        a: ".srt",
        b: ".vtt",
      },
      {
        label: "Header",
        a: "None required",
        b: "WEBVTT header required",
      },
      {
        label: "Timing separator",
        a: "Comma before milliseconds (00:00:01,000)",
        b: "Period before milliseconds (00:00:01.000)",
      },
      {
        label: "Cue identifiers",
        a: "Optional sequence numbers",
        b: "Optional cue IDs",
      },
      {
        label: "Styling",
        a: "Limited; some players read basic tags",
        b: "Cue settings, classes and CSS styling",
      },
      {
        label: "Positioning",
        a: "Not standardised",
        b: "Line, position, size and alignment settings",
      },
      {
        label: "Metadata",
        a: "Minimal",
        b: "Header metadata and region definitions",
      },
      {
        label: "Browser support",
        a: "Via players and converters, not native track support",
        b: "Native in HTML5 video tracks",
      },
      {
        label: "Best for",
        a: "Editors, YouTube, legacy players, translation",
        b: "Web video, styled captions, accessibility",
      },
    ],
    chooseA: [
      "You are uploading captions to a platform or editor that expects SRT.",
      "You want the simplest format that most tools understand.",
      "You are sending captions to a translator or transcription service.",
      "Styling and positioning are not required.",
    ],
    chooseB: [
      "You are embedding captions in an HTML5 video element.",
      "You need cue positioning or CSS styling.",
      "Your player or workflow expects WebVTT specifically.",
      "You want a format with a documented specification.",
    ],
    technical: [
      {
        heading: "The timing syntax is the practical difference",
        body: "SRT uses a comma between seconds and milliseconds, while WebVTT uses a period. A VTT file must also begin with the WEBVTT header, and a blank line separates the header from the first cue. Those differences are small enough to fix with a converter, but a naive search-and-replace can miss the header or break other punctuation. Use a subtitle converter and then play the result to confirm the timing.",
      },
      {
        heading: "VTT adds styling and positioning",
        body: "WebVTT cues can carry settings such as line, position, size and alignment, and CSS can target cue classes. That makes it possible to place captions around the picture, identify speakers or style translations differently. SRT has no equivalent standard, so a styled VTT converted to SRT will lose that presentation. If appearance matters, keep VTT as the master and treat SRT as the compatibility export.",
      },
      {
        heading: "Encoding and cue structure",
        body: "Both formats are plain text, so character encoding matters. UTF-8 is the safest choice, and a BOM can confuse some players. SRT parsers are often tolerant of missing sequence numbers and inconsistent spacing; VTT parsers follow a stricter specification. Overlapping cues, blank lines inside a cue and stray markup are common causes of captions that work in one player and fail in another.",
      },
    ],
    gotchas: [
      "A comma used for milliseconds in a VTT file can break the cue. VTT expects a period.",
      "A VTT file without the WEBVTT header is not valid WebVTT, even if the cues look correct.",
      "Converting styled VTT to SRT loses positioning and CSS classes.",
      "Use UTF-8 encoding. A byte-order mark or a legacy encoding can produce garbled accents.",
      "Blank lines inside a cue can be interpreted as the start of a new cue. Keep cue text on contiguous lines.",
    ],
    steps: [
      "Open the SRT to VTT converter and load the .srt file.",
      "Convert the file and check that the WEBVTT header and timing punctuation are correct.",
      "Play the video with the new captions and check the first and last cues.",
      "Keep the original SRT and use VTT for the web player.",
    ],
    toolSlugs: ["srt-to-vtt", "vtt-to-srt", "subtitle-shifter"],
    faqs: [
      {
        question: "Is VTT better than SRT?",
        answer:
          "VTT is better for HTML5 video and styled captions. SRT is better for maximum compatibility with editors, platforms and translation tools. Many teams keep both.",
      },
      {
        question: "Can I rename an SRT file to .vtt?",
        answer:
          "Sometimes a player will accept it, but the file is still not valid WebVTT. You need the WEBVTT header and period-based timestamps. Use a converter instead of renaming.",
      },
      {
        question: "Does YouTube accept VTT?",
        answer:
          "YouTube supports several caption formats, including SRT and VTT. Check the current upload documentation, and keep an SRT copy if your workflow uses other tools.",
      },
      {
        question: "Can I style captions in SRT?",
        answer:
          "SRT has no standard styling or positioning. Some players understand basic tags, but support is inconsistent. WebVTT is the format designed for styling.",
      },
      {
        question: "How do I fix captions that are out of sync?",
        answer:
          "Use a subtitle shifter to apply a constant offset, or retime cues individually in an editor. Check the result in the player you will actually use, because different players can render timing slightly differently.",
      },
    ],
    related: ["mp4-vs-webm", "mp3-vs-wav"],
    reviewed: "2026-11-12",
  },
  {
    slug: "mp3-vs-wav",
    a: {
      name: "MP3",
      summary:
        "A lossy, highly compatible audio format that makes small files for listening and sharing.",
    },
    b: {
      name: "WAV",
      summary:
        "Uncompressed PCM audio that keeps the exact samples, used for editing and mastering.",
    },
    verdict:
      "Use WAV while you are recording, editing or archiving audio. Use MP3 for delivery: podcasts, music previews, voice notes and anything that needs a small file and broad playback support. Converting a WAV master to MP3 is normal; converting MP3 to WAV cannot bring back the detail the encoder discarded.",
    intro:
      "MP3 and WAV sit at opposite ends of the audio workflow. WAV stores the raw samples exactly, which makes it large but predictable and easy to edit. MP3 uses perceptual coding to throw away detail the listener is less likely to notice, producing a much smaller file that plays almost anywhere. The important practical rule is to keep the WAV master and export MP3 once, rather than converting back and forth.",
    rows: [
      {
        label: "Compression",
        a: "Lossy perceptual coding",
        b: "Uncompressed PCM",
      },
      {
        label: "File size",
        a: "Small; roughly 1 MB per minute at 128 kbps",
        b: "Large; roughly 10 MB per minute at 44.1 kHz, 16-bit stereo",
      },
      {
        label: "Audio quality",
        a: "Good to excellent, depending on bitrate",
        b: "Exact representation of the recorded samples",
      },
      {
        label: "Editing",
        a: "Possible but repeated edits and saves degrade quality",
        b: "Ideal for editing and processing",
      },
      {
        label: "Metadata",
        a: "ID3 tags, cover art and track information",
        b: "Limited; often stored in a separate container or sidecar",
      },
      {
        label: "Browser support",
        a: "Universal",
        b: "Universal in modern browsers",
      },
      {
        label: "Streaming",
        a: "Well suited",
        b: "Large for streaming, though often used as an intermediate",
      },
      {
        label: "Latency",
        a: "Encoder and decoder delay",
        b: "Minimal",
      },
      {
        label: "Bit depth and sample rate",
        a: "Defined by the encoded stream, commonly 44.1 kHz",
        b: "Explicit; 16-bit or 24-bit at 44.1 or 48 kHz are common",
      },
      {
        label: "Best for",
        a: "Listening, podcasts, sharing, web delivery",
        b: "Recording, editing, mixing, archiving",
      },
    ],
    chooseA: [
      "You are publishing a podcast, voice recording or music preview.",
      "The file needs to be small and play on almost any device.",
      "You have a finished master and want a delivery copy.",
      "Metadata and cover art matter for the listener.",
    ],
    chooseB: [
      "You are still editing, mixing or applying effects.",
      "You want an archival master that will not degrade with processing.",
      "You need to inspect or process the exact samples.",
      "You are working in a DAW or video editor that prefers uncompressed audio.",
    ],
    technical: [
      {
        heading: "PCM versus perceptual coding",
        body: "WAV commonly contains PCM audio: a sequence of samples at a fixed sample rate and bit depth. Nothing is discarded, so the file is a faithful record of what was captured. MP3 analyses the signal and removes components that are considered less audible, then packs the rest efficiently. At a good bitrate most listeners cannot tell the difference on ordinary equipment, but the removed information is gone for good.",
      },
      {
        heading: "Bitrate, sample rate and bit depth",
        body: "MP3 quality is usually described by bitrate. 128 kbps is acceptable for speech, while music benefits from 192 kbps or higher, and some encoders do better than others. WAV quality is described by sample rate and bit depth: 44.1 kHz and 16-bit is CD-audio territory, while 48 kHz and 24-bit is common for video and production work. Higher numbers are not automatically better if the source cannot support them.",
      },
      {
        heading: "Transcoding and the master copy",
        body: "Every lossy encode is a one-way step. Converting MP3 to WAV changes the container but does not restore the discarded detail; converting that WAV back to MP3 adds another generation of loss. The clean workflow is to keep one uncompressed master, make edits there, and export a new MP3 for each delivery target. If you only have an MP3, treat it as the final source and avoid unnecessary re-encoding.",
      },
    ],
    gotchas: [
      "MP3 to WAV does not improve quality. It only makes the file larger.",
      "Re-encoding an MP3 at a different bitrate causes generation loss. Decode and edit from the best source you have.",
      "A 24-bit WAV is not automatically better if the original recording was noisier or lower resolution.",
      "WAV files are large. A long interview can be hundreds of megabytes, which matters for uploads and storage.",
      "Gapless playback and precise loop points can be affected by MP3 padding; WAV is safer for sample-accurate work.",
    ],
    steps: [
      "Open the Audio Converter and load the WAV or MP3 file.",
      "Choose the target format: WAV for editing, MP3 for delivery.",
      "For MP3, pick a bitrate that suits speech or music and listen to the result.",
      "Download the file and keep the uncompressed master separately.",
    ],
    toolSlugs: ["audio-converter", "audio-trimmer", "audio-normalizer"],
    faqs: [
      {
        question: "Is WAV better than MP3?",
        answer:
          "WAV is better for editing and archiving because it preserves the exact audio. MP3 is better for delivery because it is much smaller and plays everywhere. They serve different stages of the workflow.",
      },
      {
        question: "Does converting MP3 to WAV improve quality?",
        answer:
          "No. The detail removed during MP3 encoding cannot be restored. A WAV made from an MP3 is larger but not higher quality than the MP3 source.",
      },
      {
        question: "What bitrate should I use for MP3?",
        answer:
          "128 kbps is common for speech and casual listening. 192 kbps or higher is a better default for music. Test with your actual content rather than relying on a single number.",
      },
      {
        question: "Why is my WAV file so large?",
        answer:
          "WAV stores uncompressed samples. At 44.1 kHz, 16-bit stereo, roughly 10 MB is used per minute. Higher sample rates or bit depths increase that further.",
      },
      {
        question: "Can browsers edit WAV files?",
        answer:
          "Modern browsers can decode WAV and process it with the Web Audio API. Local tools can trim, normalise or convert it without uploading the file, though very long recordings are limited by device memory.",
      },
    ],
    related: ["mp4-vs-webm", "srt-vs-vtt"],
    reviewed: "2026-11-12",
  },
  {
    slug: "mp4-vs-webm",
    a: {
      name: "MP4",
      summary:
        "The universal video container, usually carrying H.264 or H.265, supported by phones, TVs and editors.",
    },
    b: {
      name: "WebM",
      summary:
        "An open web video container, usually carrying VP9 or AV1, with strong compression and alpha support.",
    },
    verdict:
      "Use MP4 for anything that has to play everywhere: social uploads, presentations, TVs, older devices and editing software. Use WebM for web embeds when you control playback and want smaller files or transparency. MP4 is the safer default; WebM is the better web-delivery format when the browser supports it.",
    intro:
      "MP4 and WebM are containers, not codecs, so comparing them is really a comparison of what usually goes inside. MP4 most often carries H.264, which is supported almost everywhere. WebM usually carries VP9 or AV1, which compress well and are designed for the open web, but have less support in older software and some hardware. The right choice depends on where the video will play, not just on file size.",
    rows: [
      {
        label: "Container",
        a: "MPEG-4 Part 14",
        b: "Matroska-based WebM",
      },
      {
        label: "Common codecs",
        a: "H.264, H.265/HEVC, AV1",
        b: "VP8, VP9, AV1",
      },
      {
        label: "Browser support",
        a: "Universal",
        b: "All current browsers; older Safari versions are limited",
      },
      {
        label: "Compression",
        a: "Good with H.264; better with H.265 or AV1",
        b: "VP9 and AV1 are competitive with or better than H.264",
      },
      {
        label: "Alpha transparency",
        a: "Not standard in common MP4 playback",
        b: "Supported with VP9 alpha in some browsers",
      },
      {
        label: "Streaming",
        a: "Very well supported",
        b: "Supported on the web, less common in hardware players",
      },
      {
        label: "Editing software",
        a: "Broad support",
        b: "Mixed; some editors need a plugin or transcode",
      },
      {
        label: "Hardware acceleration",
        a: "Broad",
        b: "Improving, but less universal on older devices",
      },
      {
        label: "File size",
        a: "Larger at the same quality with H.264",
        b: "Usually smaller at the same quality with VP9 or AV1",
      },
      {
        label: "Best for",
        a: "Social video, presentations, TV, universal sharing",
        b: "Web embeds, smaller downloads, transparent video",
      },
    ],
    chooseA: [
      "The video must play on the widest range of devices and apps.",
      "You are uploading to a social platform or sending it to someone.",
      "You need to edit the file in common video software.",
      "Hardware decoding and smooth playback on older devices matter.",
    ],
    chooseB: [
      "You are embedding the video in a web page you control.",
      "You want a smaller file at the same visual quality.",
      "You need alpha transparency in a browser.",
      "Your audience uses current browsers and you can provide an MP4 fallback.",
    ],
    technical: [
      {
        heading: "Container and codec are different things",
        body: "An MP4 file is a box that can hold video, audio, subtitles and metadata. H.264 is the codec most people mean when they say MP4, but the same container can hold H.265 or AV1. WebM is also a container, usually holding VP9 or AV1. Comparing formats without naming the codec can be misleading: an AV1 file in MP4 may be smaller than an H.264 file in MP4, while a VP9 WebM may beat both at a given quality.",
      },
      {
        heading: "Compatibility versus efficiency",
        body: "H.264 in MP4 has the broadest hardware and software support in the world. That matters for phones, TVs, set-top boxes, presentation software and older computers. VP9 and AV1 in WebM are more efficient but rely on software or newer hardware decoding. Safari's support for WebM has improved, but it is still safer to offer an MP4 fallback rather than assuming every visitor can play WebM.",
      },
      {
        heading: "Alpha transparency and the web",
        body: "WebM can carry VP9 video with an alpha channel, which lets a browser composite video over a page background. MP4 has no equivalent that works reliably across common players. If you need transparent video for a web overlay, WebM is the practical option, with a fallback for browsers that cannot decode it. For ordinary opaque video, MP4 remains the safer delivery choice.",
      },
    ],
    gotchas: [
      "MP4 is a container, not a codec. An MP4 using AV1 may not play where an H.264 MP4 would.",
      "WebM support in desktop editors and older devices is uneven. Transcode before importing if an editor rejects it.",
      "Browser-based video tools may export WebM because MediaRecorder supports it more reliably than MP4. Check the output codec, not just the extension.",
      "Transcoding between codecs always loses some quality if the source is already compressed.",
      "Alpha video is not universally supported. Test the exact browser and player combination.",
    ],
    steps: [
      "Open the Video Compressor and load the clip.",
      "Choose the compression level and export format offered by the browser.",
      "For a guaranteed H.264 MP4, use a desktop encoder if the browser only exports WebM.",
      "Test playback in the target browser or device before publishing.",
    ],
    toolSlugs: ["video-compressor", "video-trimmer", "video-to-gif"],
    faqs: [
      {
        question: "Is WebM better than MP4?",
        answer:
          "WebM is often more efficient for web delivery and can carry alpha transparency. MP4 is far more compatible. The right choice depends on where the video will play.",
      },
      {
        question: "Can I convert WebM to MP4 without losing quality?",
        answer:
          "Any conversion re-encodes the video and can lose some quality. If the source is already compressed, use a high-quality setting and keep the original as the master.",
      },
      {
        question: "Does Safari support WebM?",
        answer:
          "Recent Safari versions support WebM to varying degrees, but support is not as universal as MP4. Offer an MP4 fallback for broad audiences.",
      },
      {
        question: "What is the best format for social media?",
        answer:
          "Most platforms accept MP4 with H.264 and AAC audio, and it is the safest upload choice. Check the platform's current recommendations before uploading.",
      },
      {
        question: "Can WebM have a transparent background?",
        answer:
          "Yes, with VP9 alpha in browsers that support it. MP4 does not offer reliable alpha playback across common players.",
      },
    ],
    related: ["mov-vs-mp4", "mp3-vs-wav"],
    reviewed: "2026-11-12",
  },
  {
    slug: "mov-vs-mp4",
    a: {
      name: "MOV",
      summary:
        "Apple's QuickTime container, common in iPhone recordings and professional editing workflows.",
    },
    b: {
      name: "MP4",
      summary:
        "The universal video container, usually carrying H.264 or H.265, supported almost everywhere.",
    },
    verdict:
      "Use MP4 for sharing, social uploads, presentations and anything that must play everywhere. Use MOV when you are working in an Apple or professional editing workflow, especially with ProRes or alpha. Convert MOV to MP4 for delivery, not for archival editing.",
    intro:
      "MOV and MP4 are both containers, and they can even hold the same codecs. The practical difference is ecosystem and compatibility. iPhone recordings and professional editors often produce MOV; browsers, social platforms and consumer devices expect MP4. This comparison covers codecs, transparency, editing workflows and why an MOV that plays on a Mac may fail elsewhere.",
    rows: [
      {
        label: "Container",
        a: "QuickTime",
        b: "MPEG-4 Part 14",
      },
      {
        label: "Common codecs",
        a: "H.264, HEVC, ProRes, many others",
        b: "H.264, H.265, AV1",
      },
      {
        label: "Apple ecosystem",
        a: "Native",
        b: "Supported",
      },
      {
        label: "Browser support",
        a: "Depends on codec; often poor for ProRes",
        b: "Broad for H.264",
      },
      {
        label: "Editing",
        a: "Common in Final Cut and professional tools",
        b: "Supported by most editors",
      },
      {
        label: "Alpha transparency",
        a: "Possible with certain codecs such as ProRes 4444",
        b: "Not standard in common playback",
      },
      {
        label: "Compression",
        a: "Depends entirely on the codec",
        b: "Depends on the codec, commonly H.264",
      },
      {
        label: "Best for",
        a: "Apple capture, editing intermediates, alpha",
        b: "Universal delivery and streaming",
      },
    ],
    chooseA: [
      "You are editing in an Apple or professional workflow.",
      "The file uses ProRes or needs alpha transparency.",
      "You are keeping an intermediate for further editing.",
      "Your tools already handle QuickTime reliably.",
    ],
    chooseB: [
      "You are uploading to a social platform or website.",
      "The file must play on phones, TVs and older computers.",
      "You want the widest hardware and software support.",
      "You are delivering a finished clip to someone else.",
    ],
    technical: [
      {
        heading: "Container versus codec, again",
        body: "MOV and MP4 are boxes that hold video, audio and metadata. A MOV file with H.264 can play in many of the same places as an MP4. A MOV file with ProRes may be enormous and may not play in a browser at all. The extension alone does not tell you whether the file is web-friendly; the codec matters.",
      },
      {
        heading: "Why iPhone videos are MOV",
        body: "Apple devices often record to MOV with HEVC or H.264. The quality is good and the file works throughout the Apple ecosystem. When that file leaves the ecosystem, compatibility becomes uncertain. Converting to an H.264 MP4 is the usual delivery step, but it is a re-encode and can lose some quality.",
      },
      {
        heading: "Editing intermediates and alpha",
        body: "Professional editors may use MOV with ProRes because it is fast to decode and preserves detail through multiple edits. Some ProRes variants carry alpha, which is useful for compositing. MP4 has no comparable alpha workflow. If you need transparency, keep a suitable MOV or WebM master and create an opaque MP4 for delivery.",
      },
    ],
    gotchas: [
      "MOV is a container; a ProRes MOV may not play in a browser.",
      "Converting MOV to MP4 re-encodes the video and can lose quality.",
      "Browser-based tools may only export WebM, not MP4, depending on the browser.",
      "Alpha video is not supported in common MP4 playback.",
      "Renaming a .mov file to .mp4 does not change the codec or make it compatible.",
    ],
    steps: [
      "Open the Video Compressor and load the MOV file if the browser supports its codec.",
      "Choose the available export format and quality.",
      "For a guaranteed H.264 MP4, use a desktop encoder if the browser exports WebM.",
      "Keep the original MOV master and share the compatible delivery file.",
    ],
    toolSlugs: ["video-compressor", "video-trimmer", "video-to-gif"],
    faqs: [
      {
        question: "Is MP4 better than MOV?",
        answer:
          "MP4 is better for delivery and compatibility. MOV is better for some editing workflows, ProRes intermediates and alpha. Use the format that matches the stage of the workflow.",
      },
      {
        question: "Can I convert MOV to MP4 without losing quality?",
        answer:
          "Any conversion re-encodes the video and can lose some quality. Use a high-quality setting and keep the original MOV as the master.",
      },
      {
        question: "Why won't my MOV file play in a browser?",
        answer:
          "The container may be supported while the codec is not. ProRes and some other editing codecs are not browser-friendly. Convert to H.264 MP4 or WebM for the web.",
      },
      {
        question: "Do iPhone videos need conversion?",
        answer:
          "Often, yes, for sharing outside Apple devices or uploading to platforms that prefer MP4. Convert to H.264 MP4 for the widest compatibility.",
      },
    ],
    related: ["mp4-vs-webm"],
    reviewed: "2026-11-12",
  },
];
