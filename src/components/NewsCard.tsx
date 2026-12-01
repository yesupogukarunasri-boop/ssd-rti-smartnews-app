// @ts-nocheck -- original screen ported from the previous app; data access is typed in src/lib.
import React from "react";
import { Link } from "@/lib/router-compat";
import { Heart, Share2, Bookmark, Eye } from "lucide-react";
import { NewsItem, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

export function NewsCard({ news }: { news: NewsItem }) {
  const { savedNews, likedNews, toggleSave, toggleLike } = useStore();
  const isSaved = savedNews.includes(news.id);
  const isLiked = likedNews.includes(news.id);

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (navigator.share) {
      try {
        await navigator.share({
          title: news.title,
          text: news.description,
          url: `${window.location.origin}/news/${news.id}`,
        });
      } catch (err) {
        console.error('Share failed:', err);
      }
    } else {
      navigator.clipboard.writeText(`${window.location.origin}/news/${news.id}`);
      // toast could be added here
    }
  };

  return (
    <Link href={`/news/${news.id}`} className="block bg-card mb-4 overflow-hidden border-b border-border/50">
      <div className="relative aspect-video bg-muted">
        <img src={news.image} alt={news.title} className="w-full h-full object-cover" loading="lazy" />
        <div className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded font-medium">
          {news.category}
        </div>
      </div>
      <div className="p-4">
        <h2 className="text-lg font-bold leading-tight mb-2 text-foreground font-sans line-clamp-2" style={{ fontFamily: "var(--font-sans)" }}>
          {news.title}
        </h2>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4 font-sans leading-relaxed">
          {news.description}
        </p>
        
        <div className="flex items-center justify-between mt-auto pt-2 border-t border-border/50">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-semibold text-secondary">{news.reporterName}</span>
            <span>•</span>
            <span>{formatDistanceToNow(news.timestamp, { addSuffix: true })}</span>
          </div>
          
          <div className="flex items-center gap-4 text-muted-foreground">
            <div className="flex items-center gap-1 text-xs">
              <Eye className="w-4 h-4" />
              <span>{(news.views / 1000).toFixed(1)}k</span>
            </div>
            
            <button 
              onClick={(e) => { e.preventDefault(); toggleLike(news.id); }}
              className={cn("transition-colors", isLiked && "text-primary")}
            >
              <Heart className={cn("w-5 h-5", isLiked && "fill-current")} />
            </button>
            
            <button onClick={handleShare}>
              <Share2 className="w-5 h-5" />
            </button>
            
            <button 
              onClick={(e) => { e.preventDefault(); toggleSave(news.id); }}
              className={cn("transition-colors", isSaved && "text-primary")}
            >
              <Bookmark className={cn("w-5 h-5", isSaved && "fill-current")} />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
