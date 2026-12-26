import { AnswerScreen } from "./answer-screen";
import { experimentMetadata } from "@/lib/experiment-metadata";

export const metadata = experimentMetadata("sourced-answers");

export default function SourcedAnswersPage() {
  return <AnswerScreen />;
}
