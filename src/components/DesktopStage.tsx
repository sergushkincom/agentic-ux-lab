"use client";

import { useCallback, useRef } from "react";
import type { Effort, Scenario, WidgetSize } from "@/app/experiments/usage-widget/data";
import { RingsExplain } from "@/app/experiments/usage-widget/rings-explain";
import { DesktopScene } from "./desktop/desktop-scene";
import { MenuBar } from "./MenuBar";
import { UsageWidget } from "./UsageWidget";
import { useSimulation } from "@/hooks/useSimulation";

type DesktopStageProps = {
  size: WidgetSize;
  scenario: Scenario;
  onSizeChange: (size: WidgetSize) => void;
  onScenarioChange: (scenario: Scenario) => void;
};

export function DesktopStage({
  size,
  scenario,
  onSizeChange,
  onScenarioChange,
}: DesktopStageProps) {
  const desktopRef = useRef<HTMLDivElement>(null);
  const { models, setEffort } = useSimulation(scenario);

  const handleEffortChange = useCallback(
    (effort: Effort) => {
      setEffort(effort);
    },
    [setEffort]
  );

  return (
    <div className="usage-stage h-full w-full">
      <div className="usage-stage__desktop desktop-stage">
        <DesktopScene />
        <MenuBar />

        <div
          ref={desktopRef}
          className="usage-stage__canvas"
          aria-label="Simulated macOS desktop"
        >
          <UsageWidget
            baseModels={models}
            scenario={scenario}
            size={size}
            desktopRef={desktopRef}
            onEffortChange={handleEffortChange}
            onSizeChange={onSizeChange}
            onScenarioChange={onScenarioChange}
          />
        </div>
      </div>

      <RingsExplain />
    </div>
  );
}
