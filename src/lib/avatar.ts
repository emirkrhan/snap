import { readFile, writeFile, mkdir, exists, BaseDirectory } from "@tauri-apps/plugin-fs";
import { open } from "@tauri-apps/plugin-dialog";

const AVATAR_DIR = "avatars";
const AVATAR_COLOR_KEY = "snap_avatar_color";
const AVATAR_IMAGE_KEY = "snap_avatar_image";

export const AVATAR_COLORS = [
  "#6366f1", // indigo
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#10b981", // emerald
  "#f59e0b", // amber
  "#ef4444", // red
  "#64748b", // slate
];

export function getSavedColor(): string | null {
  return localStorage.getItem(AVATAR_COLOR_KEY);
}

export function saveColor(color: string) {
  localStorage.setItem(AVATAR_COLOR_KEY, color);
  localStorage.removeItem(AVATAR_IMAGE_KEY);
}

export function getSavedImageFilename(): string | null {
  return localStorage.getItem(AVATAR_IMAGE_KEY);
}


export async function pickAndSaveAvatar(): Promise<string | null> {
  console.log("[avatar] open dialog...");
  const selected = await open({
    multiple: false,
    filters: [{ name: "Resim", extensions: ["png", "jpg", "jpeg", "webp"] }],
  });
  console.log("[avatar] selected:", selected);
  if (!selected || typeof selected !== "string") return null;

  const ext = selected.split(".").pop()?.toLowerCase() ?? "png";

  // tauri-plugin-fs ile oku (scope-home-recursive izni gerekli)
  console.log("[avatar] reading file with plugin-fs...");
  let bytes: Uint8Array;
  try {
    bytes = await readFile(selected);
    console.log("[avatar] read bytes:", bytes.length);
  } catch (e) {
    console.error("[avatar] readFile failed:", e);
    return null;
  }

  // base64 data url — anında göster
  const mime = ext === "jpg" || ext === "jpeg" ? "image/jpeg" : `image/${ext}`;
  const base64 = btoa(String.fromCharCode(...bytes));
  const dataUrl = `data:${mime};base64,${base64}`;
  console.log("[avatar] dataUrl length:", dataUrl.length);

  // AppData'ya kaydet
  try {
    await mkdir(AVATAR_DIR, { baseDir: BaseDirectory.AppData, recursive: true });
    await writeFile(`${AVATAR_DIR}/avatar.${ext}`, bytes, { baseDir: BaseDirectory.AppData });
    localStorage.setItem(AVATAR_IMAGE_KEY, `avatar.${ext}`);
    console.log("[avatar] saved to AppData");
  } catch (e) {
    console.warn("[avatar] AppData write failed, using inline dataurl:", e);
    localStorage.setItem(AVATAR_IMAGE_KEY, `__dataurl__`);
    localStorage.setItem("snap_avatar_dataurl", dataUrl);
  }

  localStorage.removeItem(AVATAR_COLOR_KEY);
  return dataUrl;
}

export async function loadAvatarDataUrl(): Promise<string | null> {
  const saved = getSavedImageFilename();
  if (!saved) return null;

  // Fallback: inline data url
  if (saved === "__dataurl__") {
    return localStorage.getItem("snap_avatar_dataurl");
  }

  try {
    const path = `${AVATAR_DIR}/${saved}`;
    const fileExists = await exists(path, { baseDir: BaseDirectory.AppData });
    if (!fileExists) {
      localStorage.removeItem(AVATAR_IMAGE_KEY);
      return null;
    }
    const bytes = await readFile(path, { baseDir: BaseDirectory.AppData });
    const ext = saved.split(".").pop() ?? "png";
    const mime = ext === "jpg" || ext === "jpeg" ? "image/jpeg" : `image/${ext}`;
    const base64 = btoa(String.fromCharCode(...bytes));
    return `data:${mime};base64,${base64}`;
  } catch {
    return null;
  }
}
