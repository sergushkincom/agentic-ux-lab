import type { ReactNode } from "react";
import { experimentMetadata } from "@/lib/experiment-metadata";

// The page is a client component, so its metadata lives here.
export const metadata = experimentMetadata("usage-widget");

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
