import type { Metadata } from "next";
import { alt, size } from "@/app/opengraph-image";
import { getExperiment } from "@/lib/experiments";

// A page that sets its own openGraph no longer inherits the site image, so name it here.
const images = [{ url: "/opengraph-image", ...size, alt }];

/** Tab title and link preview text for one experiment, read from the registry. */
export function experimentMetadata(slug: string): Metadata {
  const experiment = getExperiment(slug);
  if (!experiment) throw new Error(`No internal experiment "${slug}" in the registry`);
  const title = `${experiment.title} · Agentic UX Lab`;
  const description = experiment.question;
  return {
    title,
    description,
    openGraph: { type: "website", url: "./", siteName: "Agentic UX Lab", title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
