import { DraftScreen } from "./draft-screen";
import { experimentMetadata } from "@/lib/experiment-metadata";

export const metadata = experimentMetadata("translation-trust");

export default function TranslationTrustPage() {
  return <DraftScreen />;
}
