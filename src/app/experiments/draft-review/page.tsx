import { ReviewScreen } from "./review-screen";
import { experimentMetadata } from "@/lib/experiment-metadata";

export const metadata = experimentMetadata("draft-review");

export default function DraftReviewPage() {
  return <ReviewScreen />;
}
