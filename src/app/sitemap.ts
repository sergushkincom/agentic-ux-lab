import type { MetadataRoute } from "next";
import { experimentHref, experiments } from "@/lib/experiments";
import { SITE_ORIGIN } from "@/lib/site";

export const dynamic = "force-static";

function absolute(path: string): string {
  if (path === "/") return SITE_ORIGIN;
  return new URL(path, SITE_ORIGIN).href;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    ...experiments
      .filter((experiment) => !experiment.href)
      .map((experiment) => experimentHref(experiment)),
  ];

  return paths.map((path) => ({ url: absolute(path) }));
}
