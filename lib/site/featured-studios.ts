export type StudioPreview =
  "image" | "pdf" | "video" | "audio" | "social" | "screenshot";

export type FeaturedStudio = {
  name: string;
  tagline: string;
  icon: string;
  category: string;
  href: string;
  preview: StudioPreview;
};

export const featuredStudios: FeaturedStudio[] = [
  {
    name: "Image Studio",
    tagline: "Crop, resize, retouch and export images in one editor.",
    icon: "Image",
    category: "image",
    href: "/studio/images",
    preview: "image",
  },
  {
    name: "PDF Studio",
    tagline: "Reorder, annotate, sign and convert PDF pages.",
    icon: "FileText",
    category: "pdf",
    href: "/studio/pdf",
    preview: "pdf",
  },
  {
    name: "Video Studio",
    tagline: "Trim, compress, convert and capture clips.",
    icon: "Video",
    category: "video",
    href: "/studio/video",
    preview: "video",
  },
  {
    name: "Audio Studio",
    tagline: "Trim, clean, normalise and export audio.",
    icon: "AudioLines",
    category: "audio",
    href: "/studio/audio",
    preview: "audio",
  },
  {
    name: "Social Studio",
    tagline: "Build posts, carousels, thumbnails and captions.",
    icon: "Share2",
    category: "social",
    href: "/studio/social",
    preview: "social",
  },
  {
    name: "Screenshot Studio",
    tagline: "Capture, annotate and frame screenshots.",
    icon: "Camera",
    category: "photo",
    href: "/studio/screenshots",
    preview: "screenshot",
  },
];
