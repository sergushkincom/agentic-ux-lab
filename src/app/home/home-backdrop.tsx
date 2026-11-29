"use client";

import { MeshGradient } from "@paper-design/shaders-react";
import { useEffect, useState } from "react";

const WASH_VARS = ["--bg", "--wash-a", "--wash-b", "--wash-c"] as const;

/**
 * Slow mesh of soft light behind the home grid.
 * A still gradient stays in place when motion is reduced or WebGL2 is missing.
 */
export function HomeBackdrop() {
  const [colors, setColors] = useState<string[] | null>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");

    const update = () => {
      if (motion.matches || !hasWebGL2()) {
        setColors(null);
        return;
      }
      setColors(readWash());
    };

    const onRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      const message = reason instanceof Error ? reason.message : String(reason ?? "");
      if (!message.includes("Paper Shaders")) return;
      event.preventDefault();
      setColors(null);
    };

    update();
    motion.addEventListener("change", update);
    scheme.addEventListener("change", update);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      motion.removeEventListener("change", update);
      scheme.removeEventListener("change", update);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return (
    <div className="home-backdrop" aria-hidden="true">
      <div className="home-backdrop__still" />
      {colors ? (
        <MeshGradient
          className="home-backdrop__shader"
          colors={colors}
          distortion={0.55}
          swirl={0.08}
          grainMixer={0.12}
          grainOverlay={0.03}
          speed={0.4}
          scale={1.35}
          rotation={18}
          fit="cover"
          minPixelRatio={1}
          maxPixelCount={1920 * 1080}
          width="100%"
          height="100%"
        />
      ) : null}
    </div>
  );
}

function readWash(): string[] | null {
  const style = getComputedStyle(document.documentElement);
  const colors = WASH_VARS.map((name) => style.getPropertyValue(name).trim());
  if (colors.some((color) => !color.startsWith("#"))) return null;
  return colors;
}

function hasWebGL2(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2", {
      antialias: false,
      depth: false,
      stencil: false,
    });
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}
