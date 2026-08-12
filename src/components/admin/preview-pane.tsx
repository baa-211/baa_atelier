"use client";

import { useState } from "react";

/**
 * Live preview of a real published route, in an iframe.
 *
 * It shows what is on disk, not the unsaved form state, so it updates when you
 * save. That is deliberate: it is the actual page a visitor would get.
 */
export function PreviewPane({
  path,
  /** Bumping this from the parent (e.g. after a save) reloads the frame. */
  version = 0,
}: {
  path: string;
  version?: number;
}) {
  const [manual, setManual] = useState(0);
  const key = `${path}-${version}-${manual}`;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-4 py-2.5">
        <span className="truncate text-xs uppercase tracking-[0.14em] text-ink-faint">
          Preview · {path}
        </span>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            className="adm-icon-btn"
            aria-label="Reload preview"
            title="Reload preview"
            onClick={() => setManual((n) => n + 1)}
          >
            ↻
          </button>
          <a
            href={path}
            target="_blank"
            rel="noreferrer"
            className="adm-icon-btn"
            aria-label="Open in a new tab"
            title="Open in a new tab"
          >
            ↗
          </a>
        </div>
      </div>

      <iframe
        key={key}
        src={path}
        title={`Preview of ${path}`}
        className="h-full w-full flex-1 bg-paper"
      />
    </div>
  );
}
