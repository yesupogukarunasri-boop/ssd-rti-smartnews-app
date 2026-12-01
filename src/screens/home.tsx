// @ts-nocheck -- original screen ported from the previous app; data access is typed in src/lib.
import React, { useEffect, useState } from "react";
import { Layout } from "@/components/Layout";
import { NewsCard } from "@/components/NewsCard";
import { useStore } from "@/lib/store";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  "అన్ని", "రాజకీయాలు", "టెక్నాలజీ", "క్రీడలు", "సినిమా", 
  "వ్యాపారం", "నేరాలు", "వాతావరణం", "జాతీయ", "తెలంగాణ", 
  "ఆంధ్రప్రదేశ్", "విద్య", "హెల్త్"
];

export default function Home() {
  const { news, refresh } = useStore();
  const [activeCategory, setActiveCategory] = useState("అన్ని");
  const [language, setLanguage] = useState<"te" | "en">("te");

  // Auto-refresh latest news every 30 seconds
  useEffect(() => {
    const id = setInterval(refresh, 30000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredNews = news
    .filter(n => n.status === "approved")
    .filter(n => activeCategory === "అన్ని" || n.category === activeCategory)
    .sort((a, b) => b.timestamp - a.timestamp);

  return (
    <Layout>
      <div className="flex flex-col">
        {/* Language Toggle & Ticker Bar */}
        <div className="bg-primary text-primary-foreground flex items-center h-10 text-sm overflow-hidden">
          <div className="bg-secondary px-3 h-full flex items-center font-bold shrink-0 z-10 shadow-[4px_0_10px_rgba(0,0,0,0.2)]">
            బ్రేకింగ్ న్యూస్
          </div>
          <div className="flex-1 overflow-hidden whitespace-nowrap">
            <div className="animate-ticker inline-block pl-4">
              <span className="mr-8">రాష్ట్రంలో కొత్త పథకాలు ప్రారంభం... </span>
              <span className="mr-8">క్రికెట్ మ్యాచ్‌లో అద్భుత విజయం... </span>
              <span className="mr-8">స్టాక్ మార్కెట్లో భారీ లాభాలు... </span>
              <span className="mr-8">భారీ వర్షాల హెచ్చరికలు జారీ... </span>
            </div>
          </div>
        </div>

        {/* Category Chips */}
        <div className="bg-card border-b py-2 px-2 overflow-x-auto no-scrollbar flex items-center gap-2 sticky top-0 z-20">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                activeCategory === cat 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* News Feed */}
        <div className="bg-muted/30">
          {filteredNews.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <NewsCard news={item} />
            </motion.div>
          ))}
          {filteredNews.length === 0 && (
            <div className="py-20 text-center text-muted-foreground flex flex-col items-center">
              <p>No news found in this category.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
