import { supabase } from "@/integrations/supabase/client";
import { uploadImage } from "@/lib/media";

const key = (email: string) => `pendingReporterPhoto:${email.toLowerCase()}`;

/** Keeps the registration photo on this device until the reporter's first sign-in (email must be confirmed first). */
export function stashPhoto(email: string, dataUrl: string) {
  try { if (dataUrl) localStorage.setItem(key(email), dataUrl); } catch { /* optional */ }
}

export async function uploadPendingPhoto(email: string) {
  let dataUrl: string | null = null;
  try { dataUrl = localStorage.getItem(key(email)); } catch { return; }
  if (!dataUrl) return;
  try {
    const blob = await (await fetch(dataUrl)).blob();
    const ref = await uploadImage(blob, "reporter");
    await supabase.rpc("set_my_reporter_photo", { _url: ref });
    localStorage.removeItem(key(email));
  } catch { /* retried on next sign-in */ }
}
