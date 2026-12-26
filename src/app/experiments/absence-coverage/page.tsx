import { CoverageScreen } from "./coverage-screen";
import { experimentMetadata } from "@/lib/experiment-metadata";

export const metadata = experimentMetadata("absence-coverage");

export default function AbsenceCoveragePage() {
  return <CoverageScreen />;
}
