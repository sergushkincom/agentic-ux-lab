import { HudScreen } from "./hud-screen";
import { experimentMetadata } from "@/lib/experiment-metadata";

export const metadata = experimentMetadata("agent-hud");

export default function AgentHudPage() {
  return <HudScreen />;
}
