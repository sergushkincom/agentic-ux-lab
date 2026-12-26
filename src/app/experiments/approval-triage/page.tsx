import { ApprovalTriageScreen } from "./approval-triage-screen";
import { experimentMetadata } from "@/lib/experiment-metadata";

export const metadata = experimentMetadata("approval-triage");

export default function ApprovalTriagePage() {
  return <ApprovalTriageScreen />;
}
