#!/usr/bin/env node
/**
 * Live preview for the mission control board.
 *
 * Serves the generated board on localhost, watches the files it is built from,
 * and pushes a reload to any open tab when one of them changes. The open view
 * and scroll position survive the reload, so you can leave it up on a second
 * screen while you edit.
 *
 *   npm run board:watch            → http://localhost:4321
 *   npm run board:watch -- --port 5000
 */
import { createServer } from "node:http";
import { watch } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { buildBoard, reportBuild, root, boardDir } from "./build.mjs";

const args = process.argv.slice(2);
const portFlag = args.indexOf("--port");
const PORT = Number(portFlag !== -1 ? args[portFlag + 1] : process.env.BOARD_PORT ?? 4321);

const WATCHED = [
  path.join(root, "src/content"),
  path.join(root, "src/app/globals.css"),
  path.join(root, "src/app/layout.tsx"),
  path.join(root, "public/brand"),
  path.join(boardDir, "data"),
  boardDir,
];

const clients = new Set();
let building = false;
let queued = false;

async function rebuild(reason) {
  if (building) {
    queued = true;
    return;
  }
  building = true;

  try {
    const result = await buildBoard({ live: true });
    if (reason) console.log(`\n[${new Date().toLocaleTimeString("en-US")}] rebuilt after ${reason}`);
    reportBuild(result);
    for (const client of clients) client.write("event: rebuild\ndata: 1\n\n");
  } catch (err) {
    console.error(`Build failed: ${err.message ?? err}`);
  } finally {
    building = false;
    if (queued) {
      queued = false;
      rebuild("a change during the last build");
    }
  }
}

/* Coalesce editor save storms into one rebuild. */
let timer = null;
function scheduleRebuild(reason) {
  clearTimeout(timer);
  timer = setTimeout(() => rebuild(reason), 120);
}

const server = createServer(async (req, res) => {
  const url = (req.url ?? "/").split("?")[0];

  if (url === "/__events") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });
    res.write("retry: 1000\n\n");
    clients.add(res);
    req.on("close", () => clients.delete(res));
    return;
  }

  if (url === "/" || url === "/index.html") {
    try {
      const html = await readFile(path.join(boardDir, "index.html"), "utf8");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
      res.end(html);
    } catch {
      res.writeHead(503, { "Content-Type": "text/plain" });
      res.end("The board has not been built yet. Check the terminal for build errors.");
    }
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("Not found");
});

await rebuild();

for (const target of WATCHED) {
  try {
    watch(target, { recursive: true }, (_event, file) => {
      // The board writes its own output and thumbnail cache here; rebuilding on
      // either would loop.
      if (file && (file.endsWith(".html") || file.split(path.sep)[0] === "cache")) return;
      scheduleRebuild(`a change in ${path.relative(root, target)}${file ? `/${file}` : ""}`);
    });
  } catch {
    // A missing optional path (no brand folder yet, say) is not worth failing over.
  }
}

server.listen(PORT, () => {
  console.log(`\nLive board  →  http://localhost:${PORT}`);
  console.log("Watching content, brand sources, and .mission-control/data — edit and the page reloads itself.");
  console.log("Press Ctrl+C to stop.\n");
});

const shutdown = () => {
  for (const client of clients) client.end();
  server.close(() => process.exit(0));
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
