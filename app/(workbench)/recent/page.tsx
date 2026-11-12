import type { Metadata } from "next";
import { RecentToolsList } from "@/components/recent-tools-list";

export const metadata: Metadata = {
  title: "Recent tools",
  description: "The tools you used most recently on utils.sbs.",
  robots: { index: false, follow: false },
};

export default function RecentPage() {
  return (
    <div className="mx-auto max-w-[1180px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <p className="mono-label text-muted">Recent</p>
      <h1 className="serif mt-4 text-5xl leading-[0.9] tracking-[-0.04em] sm:text-7xl">
        Pick up where you left off.
      </h1>
      <p className="mt-6 max-w-[620px] text-[15px] leading-relaxed text-muted">
        Every tool you open is saved here on this device. Nothing is sent to a
        server, and clearing your browser data removes this history too.
      </p>
      <RecentToolsList />
    </div>
  );
}
