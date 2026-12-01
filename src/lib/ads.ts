import { supabase } from "@/integrations/supabase/client";
import { resolveImages } from "@/lib/media";

export type Ad = { id: string; title: string; image: string; imageRef: string; type: string; link: string; createdAt: number };

export async function getAds(): Promise<Ad[]> {
  const { data } = await supabase.from("ads").select("*").order("created_at", { ascending: false });
  const rows = data ?? [];
  const urls = await resolveImages(rows.map((r) => r.image_url));
  return rows.map((r) => ({ id: r.id, title: r.title, image: urls.get(r.image_url) ?? "", imageRef: r.image_url, type: r.type, link: r.link, createdAt: new Date(r.created_at).getTime() }));
}

export async function addAd(ad: { title: string; image: string; type: string; link?: string }) {
  const { error } = await supabase.from("ads").insert({ title: ad.title, image_url: ad.image, type: ad.type, link: ad.link ?? "" });
  if (error) throw new Error("Only admins can add ads");
}

export async function deleteAd(id: string) {
  const { error } = await supabase.from("ads").delete().eq("id", id);
  if (error) throw new Error("Only admins can delete ads");
}
