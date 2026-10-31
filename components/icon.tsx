import {
  ArrowLeftRight,
  AudioLines,
  Binary,
  Braces,
  Calculator,
  Camera,
  Captions,
  Clock,
  Code2,
  Dices,
  FilePen,
  FileText,
  HeartPulse,
  Image as ImageIcon,
  Landmark,
  Layers,
  Palette,
  PenLine,
  QrCode,
  Search,
  Share2,
  ShieldCheck,
  Sigma,
  Sparkles,
  Table2,
  Type,
  Video,
  Wrench,
  type LucideIcon,
} from "lucide-react";

const map: Record<string, LucideIcon> = {
  Image: ImageIcon,
  Camera,
  Video,
  AudioLines,
  Captions,
  FileText,
  FilePen,
  Type,
  Braces,
  Table2,
  Palette,
  Search,
  Share2,
  Sparkles,
  ArrowLeftRight,
  Calculator,
  Landmark,
  HeartPulse,
  Clock,
  ShieldCheck,
  PenLine,
  Code2,
  Sigma,
  Binary,
  Dices,
  QrCode,
  Wrench,
  Layers,
};

export function CategoryIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Icon = map[name] ?? Sparkles;
  return <Icon className={className} aria-hidden="true" strokeWidth={1.7} />;
}
