import { SilentApprovalsScreen } from "./silent-approvals-screen";
import { experimentMetadata } from "@/lib/experiment-metadata";

export const metadata = experimentMetadata("silent-approvals");

export default function SilentApprovalsPage() {
  return <SilentApprovalsScreen />;
}
