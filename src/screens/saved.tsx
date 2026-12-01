// @ts-nocheck -- original screen ported from the previous app; data access is typed in src/lib.
import React from "react";
import { Layout } from "@/components/Layout";
import { NewsCard } from "@/components/NewsCard";
import { useStore } from "@/lib/store";
import { BookmarkX } from "lucide-react";

export default function Saved() {
  const { news, savedNews } = useStore();

  const savedItems = news.filter(n => savedNews.includes(n.id));

  return (
    <Layout>
      <div className="bg-primary text-primary-foreground p-4 font-bold text-lg sticky top-0 z-10 shadow-md">
        Saved News
      </div>
      <div className="bg-muted/30 min-h-screen pb-20">
        {savedItems.length > 0 ? (
          savedItems.map((item) => (
            <NewsCard key={item.id} news={item} />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center pt-32 px-4 text-center">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center text-muted-foreground mb-4">
              <BookmarkX className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">No saved news yet</h3>
            <p className="text-muted-foreground text-sm max-w-[250px]">
              Tap the bookmark icon on any news article to save it for later reading.
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
