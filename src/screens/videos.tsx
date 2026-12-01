// @ts-nocheck -- original screen ported from the previous app; data access is typed in src/lib.
import React from "react";
import { Layout } from "@/components/Layout";
import { Play } from "lucide-react";
import { motion } from "framer-motion";

const VIDEOS = [
  { id: 1, title: "ముఖ్యమంత్రి ప్రెస్ మీట్ లైవ్", time: "2 hours ago", category: "రాజకీయాలు", thumb: "/images/news_politics.jpg" },
  { id: 2, title: "కొత్త స్మార్ట్‌ఫోన్ అన్‌బాక్సింగ్ అండ్ రివ్యూ", time: "5 hours ago", category: "టెక్నాలజీ", thumb: "/images/news_tech.jpg" },
  { id: 3, title: "మ్యాచ్ హైలైట్స్ - ఇండియా vs ఆస్ట్రేలియా", time: "1 day ago", category: "క్రీడలు", thumb: "/images/news_sports.jpg" },
  { id: 4, title: "స్టాక్ మార్కెట్ నిపుణుల సలహాలు", time: "2 days ago", category: "వ్యాపారం", thumb: "/images/news_business.jpg" },
];

export default function Videos() {
  return (
    <Layout>
      <div className="bg-primary text-primary-foreground p-3 font-bold text-lg sticky top-0 z-10 shadow-md">
        వీడియోలు (Videos)
      </div>
      <div className="p-2 grid grid-cols-1 md:grid-cols-2 gap-3 pb-20">
        {VIDEOS.map((video, i) => (
          <motion.div
            key={video.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-card rounded-lg overflow-hidden shadow-sm border"
          >
            <div className="relative aspect-video bg-muted group cursor-pointer">
              <img src={video.thumb} alt={video.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center group-hover:bg-black/40 transition-colors">
                <div className="w-12 h-12 bg-primary/90 rounded-full flex items-center justify-center text-white backdrop-blur-sm shadow-lg group-hover:scale-110 transition-transform">
                  <Play className="w-6 h-6 ml-1" />
                </div>
              </div>
              <div className="absolute bottom-2 right-2 bg-black/70 text-white text-[10px] px-2 py-1 rounded">
                10:45
              </div>
            </div>
            <div className="p-3">
              <div className="text-xs text-primary font-bold mb-1">{video.category}</div>
              <h3 className="font-bold text-sm line-clamp-2 leading-tight mb-2">{video.title}</h3>
              <div className="text-xs text-muted-foreground">{video.time}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </Layout>
  );
}
