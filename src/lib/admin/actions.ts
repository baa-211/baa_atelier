"use server";

/**
 * Every mutation the studio admin can perform.
 *
 * Server actions are individually reachable endpoints, so each one re-checks
 * authorisation itself rather than relying on the admin layout's redirect.
 */

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeContent } from "@/content/store";
import type {
  CollectionPiece,
  Project,
  ServicesContent,
  SiteContent,
} from "@/content/types";
import {
  checkPassword,
  createSession,
  destroySession,
  isAdminConfigured,
  requireAuth,
} from "./auth";
import { deleteMedia, saveUpload } from "./media";
import {
  ValidationError,
  normaliseCollection,
  normaliseProjects,
  normaliseServices,
  normaliseSite,
} from "./validate";

export type ActionResult = { ok: boolean; message: string };
export type UploadResult = ActionResult & { src?: string };

const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;
const ALLOWED_UPLOAD_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/svg+xml",
]);

/** Refresh every published page that reads from the content store. */
function revalidateSite(): void {
  revalidatePath("/", "layout");
}

/** Turn a thrown error into a message the studio can actually act on. */
function toMessage(error: unknown, fallback: string): string {
  if (error instanceof ValidationError) return error.message;
  if (error instanceof Error && error.message.startsWith("Not authorised")) {
    return error.message;
  }
  if (
    error instanceof Error &&
    (error.message.includes("EROFS") || error.message.includes("EACCES"))
  ) {
    return "The content files are read-only here. Run the admin locally to make edits, then commit and push.";
  }
  console.error("[admin]", error);
  return fallback;
}

/* ------------------------------------------------------------------ *
   Session
 * ------------------------------------------------------------------ */

export async function signIn(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  if (!isAdminConfigured()) {
    return {
      ok: false,
      message: "No ADMIN_PASSWORD is set on the server, so the admin cannot be unlocked.",
    };
  }

  const candidate = String(formData.get("password") ?? "");
  if (!checkPassword(candidate)) {
    return { ok: false, message: "That password is not right." };
  }

  await createSession();
  // The caller navigates on success. Redirecting from inside a `useActionState`
  // action leaves the form stuck in its pending state.
  return { ok: true, message: "Welcome back." };
}

export async function signOut(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}

/* ------------------------------------------------------------------ *
   Content
 * ------------------------------------------------------------------ */

export async function saveProjects(projects: Project[]): Promise<ActionResult> {
  try {
    await requireAuth();
    await writeContent("projects", normaliseProjects(projects));
    revalidateSite();
    return { ok: true, message: "Projects saved and published to the site." };
  } catch (error) {
    return { ok: false, message: toMessage(error, "Could not save the projects.") };
  }
}

export async function saveCollection(
  pieces: CollectionPiece[],
): Promise<ActionResult> {
  try {
    await requireAuth();
    await writeContent("collection", normaliseCollection(pieces));
    revalidateSite();
    return { ok: true, message: "Collection saved and published to the site." };
  } catch (error) {
    return { ok: false, message: toMessage(error, "Could not save the collection.") };
  }
}

export async function saveServices(
  services: ServicesContent,
): Promise<ActionResult> {
  try {
    await requireAuth();
    await writeContent("services", normaliseServices(services));
    revalidateSite();
    return { ok: true, message: "Services saved and published to the site." };
  } catch (error) {
    return { ok: false, message: toMessage(error, "Could not save the services.") };
  }
}

export async function saveSite(site: SiteContent): Promise<ActionResult> {
  try {
    await requireAuth();
    await writeContent("site", normaliseSite(site));
    revalidateSite();
    return { ok: true, message: "Studio details saved and published to the site." };
  } catch (error) {
    return { ok: false, message: toMessage(error, "Could not save the studio details.") };
  }
}

/* ------------------------------------------------------------------ *
   Media
 * ------------------------------------------------------------------ */

export async function uploadImage(
  _prev: UploadResult | null,
  formData: FormData,
): Promise<UploadResult> {
  try {
    await requireAuth();

    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return { ok: false, message: "Choose an image to upload." };
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return { ok: false, message: "That image is over 12 MB. Please optimise it first." };
    }
    if (!ALLOWED_UPLOAD_TYPES.has(file.type)) {
      return { ok: false, message: "Only JPG, PNG, WebP, AVIF, GIF, and SVG images are allowed." };
    }

    const folder = String(formData.get("folder") ?? "").trim();
    if (!folder) return { ok: false, message: "Choose a folder for the image." };

    const buffer = Buffer.from(await file.arrayBuffer());
    const src = await saveUpload(folder, file.name, buffer);

    revalidatePath("/admin/media");
    return { ok: true, message: `Uploaded to ${src}`, src };
  } catch (error) {
    return { ok: false, message: toMessage(error, "Could not upload that image.") };
  }
}

export async function removeImage(src: string): Promise<ActionResult> {
  try {
    await requireAuth();
    await deleteMedia(src);
    revalidatePath("/admin/media");
    return { ok: true, message: `Deleted ${src}` };
  } catch (error) {
    return { ok: false, message: toMessage(error, "Could not delete that image.") };
  }
}
