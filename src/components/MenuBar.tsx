"use client";

import { useEffect, useState } from "react";
import { formatTime } from "@/app/experiments/usage-widget/format";

export function MenuBar() {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    setTime(new Date());
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="desktop-menubar" aria-label="Menu bar">
      <div className="desktop-menubar__left" aria-hidden="true">
        <span className="desktop-menubar__mark" />
        <span className="desktop-menubar__app">Desktop</span>
        <span>File</span>
        <span>Edit</span>
        <span>View</span>
      </div>
      <time
        className="desktop-menubar__time"
        dateTime={time?.toISOString()}
      >
        {time ? formatTime(time) : ""}
      </time>
    </header>
  );
}
