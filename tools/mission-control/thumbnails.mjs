/**
 * Brand logo thumbnails.
 *
 * The board embeds its imagery as data URIs so the page stays one portable file
 * you can move anywhere and still open. Embedding the source rasters at full
 * resolution would push the page past 3 MB, which is wasteful for something that
 * rebuilds on every save, so they are downscaled once and cached.
 *
 * Downscaling uses the Chromium that Playwright already installs as a
 * devDependency. If it is not available the raw file is embedded instead, so the
 * board never fails over a thumbnail.
 */
import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const MAX_EDGE = 640;
const QUALITY = 0.82;

let browserPromise = null;

async function getBrowser() {
  if (browserPromise) return browserPromise;

  browserPromise = (async () => {
    const { chromium } = await import("playwright");
    const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH;
    return chromium.launch(executablePath ? { executablePath } : {});
  })();

  return browserPromise;
}

export async function closeBrowser() {
  if (!browserPromise) return;
  try {
    const browser = await browserPromise;
    await browser.close();
  } catch {
    // Nothing to close.
  }
  browserPromise = null;
}

/** Downscale one image in a headless page and return a WebP data URI. */
async function downscale(sourceDataUri) {
  const browser = await getBrowser();
  const page = await browser.newPage();

  try {
    return await page.evaluate(
      async ({ src, maxEdge, quality }) => {
        const image = new Image();
        image.src = src;
        await image.decode();

        const scale = Math.min(1, maxEdge / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.naturalWidth * scale);
        canvas.height = Math.round(image.naturalHeight * scale);

        const ctx = canvas.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

        return canvas.toDataURL("image/webp", quality);
      },
      { src: sourceDataUri, maxEdge: MAX_EDGE, quality: QUALITY },
    );
  } finally {
    await page.close();
  }
}

/**
 * Returns a data URI for `file`, downscaled and cached. The cache key includes
 * the source size and mtime, so replacing a logo regenerates the thumbnail.
 */
export async function thumbnail({ file, mime, cacheDir }) {
  const bytes = await readFile(file);
  const rawUri = `data:${mime};base64,${bytes.toString("base64")}`;

  // Small enough that shrinking it would not pay for itself.
  if (bytes.length < 120_000 || mime === "image/svg+xml") {
    return { dataUri: rawUri, bytes: bytes.length, scaled: false };
  }

  const info = await stat(file);
  const key = `${path.basename(file)}.${info.size}-${Math.round(info.mtimeMs)}.txt`;
  const cached = path.join(cacheDir, key);

  if (existsSync(cached)) {
    const dataUri = await readFile(cached, "utf8");
    return { dataUri, bytes: bytes.length, scaled: true, cached: true };
  }

  try {
    const dataUri = await downscale(rawUri);
    await mkdir(cacheDir, { recursive: true });
    await writeFile(cached, dataUri, "utf8");
    return { dataUri, bytes: bytes.length, scaled: true };
  } catch {
    // No browser available: embed the original rather than dropping the logo.
    return { dataUri: rawUri, bytes: bytes.length, scaled: false };
  }
}
