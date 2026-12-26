import { QuietApprovalsScreen } from "./quiet-approvals-screen";
import { experimentMetadata } from "@/lib/experiment-metadata";

export const metadata = experimentMetadata("quiet-approvals");

export default function QuietApprovalsPage() {
  return <QuietApprovalsScreen />;
}
