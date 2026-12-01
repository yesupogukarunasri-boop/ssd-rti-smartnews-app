import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { compressImage, resolveImages, uploadImage } from "@/lib/media";
import { useAuth } from "@/lib/auth";

export type Category =
  | "అన్ని" | "రాజకీయాలు" | "టెక్నాలజీ" | "క్రీడలు" | "సినిమా" | "వ్యాపారం" | "నేరాలు"
  | "వాతావరణం" | "జాతీయ" | "తెలంగాణ" | "ఆంధ్రప్రదేశ్" | "విద్య" | "హెల్త్";

export interface NewsItem {
  id: string;
  title: string;
  description: string;
  category: Category;
  image: string;
  reporterName: string;
  reporterId: string;
  authorId?: string | null;
  location: string;
  timestamp: number;
  views: number;
  status: "pending" | "approved" | "rejected";
}

const changeEvent = "smart-news:changed";
function notifyChanged() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(changeEvent));
}

type NewsRow = {
  id: string; title: string; description: string; category: string; image_url: string; reporter_name: string;
  reporter_code: string; author_id: string | null; location: string; views: number; status: string; created_at: string;
};

async function mapRows(rows: NewsRow[]): Promise<NewsItem[]> {
  const urls = await resolveImages(rows.map((r) => r.image_url));
  return rows.map((r) => ({
    id: r.id, title: r.title, description: r.description, category: r.category as Category,
    image: urls.get(r.image_url) ?? "", reporterName: r.reporter_name, reporterId: r.reporter_code,
    authorId: r.author_id, location: r.location, timestamp: new Date(r.created_at).getTime(),
    views: Number(r.views), status: r.status as NewsItem["status"],
  }));
}

/** Returns every news row the current person may see (public: approved; reporter: + own; admin: all). */
export async function getNews(): Promise<NewsItem[]> {
  const { data, error } = await supabase.from("news").select("*").order("created_at", { ascending: false }).limit(500);
  if (error) throw new Error("News could not be loaded");
  return mapRows((data ?? []) as NewsRow[]);
}

export async function getNewsById(id: string): Promise<NewsItem | null> {
  const { data } = await supabase.from("news").select("*").eq("id", id).maybeSingle();
  if (!data) return null;
  return (await mapRows([data as NewsRow]))[0] ?? null;
}

export async function addNews(item: Omit<NewsItem, "id" | "timestamp" | "views" | "status">): Promise<void> {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) throw new Error("Please sign in as a reporter");
  const { error } = await supabase.from("news").insert({
    title: item.title, description: item.description, category: item.category, image_url: item.image,
    reporter_name: item.reporterName, reporter_code: item.reporterId, location: item.location,
    author_id: u.user.id, status: "pending", views: 0,
  });
  if (error) throw new Error("Only approved and enabled reporters can submit news");
  notifyChanged();
}

export async function updateNews(id: string, status: NewsItem["status"]): Promise<void> {
  const { data, error } = await supabase.from("news").update({ status }).eq("id", id).select("id");
  if (error || !data?.length) throw new Error("Only admins can change news status");
  notifyChanged();
}
export const approveNews = (id: string) => updateNews(id, "approved");
export const rejectNews = (id: string) => updateNews(id, "rejected");

export async function deleteNews(id: string): Promise<void> {
  const { data, error } = await supabase.from("news").delete().eq("id", id).select("id");
  if (error || !data?.length) throw new Error("Only admins can delete news");
  notifyChanged();
}

export async function incrementViews(id: string) {
  await supabase.rpc("increment_news_views", { _id: id });
}

export async function uploadNewsImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file");
  if (file.size > 10 * 1024 * 1024) throw new Error("Image must be smaller than 10MB");
  return uploadImage(await compressImage(file), "news");
}

export const initDB = () => {};

function readList(key: string): string[] {
  try { return JSON.parse(localStorage.getItem(key) || "[]") as string[]; } catch { return []; }
}

export const useStore = () => {
  const auth = useAuth();
  const [news, setNewsState] = useState<NewsItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [savedNews, setSavedNews] = useState<string[]>([]);
  const [likedNews, setLikedNews] = useState<string[]>([]);

  const refresh = () => {
    void getNews().then(setNewsState).catch(() => setNewsState([])).finally(() => setLoaded(true));
    setSavedNews(readList("savedNews"));
    setLikedNews(readList("likedNews"));
  };

  useEffect(() => {
    refresh();
    const onChanged = () => refresh();
    window.addEventListener(changeEvent, onChanged);
    return () => window.removeEventListener(changeEvent, onChanged);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.user?.id]);

  const user = auth.user
    ? {
        role: auth.isAdmin ? "admin" : auth.reporter ? "reporter" : "user",
        id: auth.reporter?.reporter_code ?? auth.user.email ?? auth.user.id,
        name: auth.reporter?.name ?? (auth.user.user_metadata?.["name"] as string | undefined) ?? auth.user.email ?? "",
      }
    : null;

  const toggleSave = (id: string) => {
    const next = savedNews.includes(id) ? savedNews.filter((v) => v !== id) : [...savedNews, id];
    setSavedNews(next);
    try { localStorage.setItem("savedNews", JSON.stringify(next)); } catch { /* optional */ }
  };
  const toggleLike = (id: string) => {
    const next = likedNews.includes(id) ? likedNews.filter((v) => v !== id) : [...likedNews, id];
    setLikedNews(next);
    try { localStorage.setItem("likedNews", JSON.stringify(next)); } catch { /* optional */ }
  };

  return { news, loaded, savedNews, likedNews, user, auth, toggleSave, toggleLike, refresh };
};
