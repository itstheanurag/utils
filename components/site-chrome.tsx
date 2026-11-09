"use client";

import { usePathname } from "next/navigation";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";

const CONTENT_PAGES = new Set([
  "/categories",
  "/privacy",
  "/methodology",
  "/faq",
]);

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  const isContentPage = CONTENT_PAGES.has(pathname);

  if (!isContentPage) return <>{children}</>;

  return (
    <>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}
