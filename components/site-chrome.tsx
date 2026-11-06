"use client";

import { usePathname } from "next/navigation";
import { toolBySlug } from "@/lib/registry";
import { usesStudio } from "@/lib/studio-router";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  const segments = pathname.split("/");
  const tool =
    segments[1] === "tools" && segments[2]
      ? toolBySlug.get(segments[2])
      : undefined;
  const studio = pathname.startsWith("/studio") || Boolean(tool && usesStudio(tool));

  if (studio) return <>{children}</>;

  return (
    <>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}
