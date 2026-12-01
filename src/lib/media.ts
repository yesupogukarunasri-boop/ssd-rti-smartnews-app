import { supabase } from "@/integrations/supabase/client";

const PREFIX = "media:";
const cache = new Map<string, string>();

/** Turns stored image references into viewable URLs (bucket is private; signed links last a year). */
export async function resolveImages(refs: string[]): Promise<Map<string, string>> {
  const paths = [...new Set(refs.filter((r) => r.startsWith(PREFIX)).map((r) => r.slice(PREFIX.length)))].filter((p) => !cache.has(p));
  if (paths.length) {
    const { data } = await supabase.storage.from("media").createSignedUrls(paths, 60 * 60 * 24 * 365);
    for (const row of data ?? []) if (row.path && row.signedUrl) cache.set(row.path, row.signedUrl);
  }
  const out = new Map<string, string>();
  for (const r of refs) out.set(r, r.startsWith(PREFIX) ? cache.get(r.slice(PREFIX.length)) ?? "" : r);
  return out;
}

export function compressImage(file: File, maxW = 1280, quality = 0.82): Promise<Blob> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve(file);
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const scale = Math.min(1, maxW / image.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(file);
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((b) => resolve(b ?? file), "image/jpeg", quality);
      };
      image.onerror = () => resolve(file);
      image.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/** Uploads into the signed-in user's own folder and returns a stored reference. */
export async function uploadImage(file: Blob, folder: string): Promise<string> {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) throw new Error("Please sign in first");
  const path = `${u.user.id}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const { error } = await supabase.storage.from("media").upload(path, file, { contentType: "image/jpeg" });
  if (error) throw new Error("Image upload failed. Please try again.");
  return PREFIX + path;
}
