import { StateCommentsScreen } from "./state-comments-screen";
import { experimentMetadata } from "@/lib/experiment-metadata";

export const metadata = experimentMetadata("state-comments");

export default function StateCommentsPage() {
  return <StateCommentsScreen />;
}
