// @ts-nocheck -- original screen ported from the previous app; data access is typed in src/lib.
import React, { useRef, useState } from "react";
import { useRoute, Link, useLocation } from "@/lib/router-compat";
import { Logo } from "@/components/Logo";
import { useStore, incrementViews } from "@/lib/store";
import {
  ArrowLeft, Share2, Bookmark, Download, Eye, MapPin,
  Clock, User as UserIcon, X, Link2, MessageCircle, Send,
  Facebook,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export default function NewsDetail() {
  const [, params] = useRoute("/news/:id");
  const [, setLocation] = useLocation();
  const { news, loaded, savedNews, toggleSave } = useStore();
  const item = news.find((n) => n.id === params?.id);
  const posterRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const viewedId = params?.id;
  React.useEffect(() => {
    if (viewedId) void incrementViews(viewedId);
  }, [viewedId]);

  if (!item && !loaded) return <div className="min-h-[100dvh] flex items-center justify-center"><Logo className="w-20 h-20 animate-pulse" /></div>;

  if (!item) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <Logo className="w-20 h-20 mb-3 opacity-60" />
        <h2 className="font-bold text-lg">News not found</h2>
        <Link
          href="/home"
          className="mt-4 bg-primary text-primary-foreground px-5 py-2 rounded-lg text-sm font-semibold"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const isSaved = savedNews.includes(item.id);

  const shareUrl = `${window.location.origin}/news/${item.id}`;
  const shareText = `${item.title}\n\n${item.description}\n\n`;

  const openShare = () => setShareOpen(true);

  const shareTo = (channel: "whatsapp" | "facebook" | "telegram" | "copy") => {
    const enc = encodeURIComponent;
    if (channel === "whatsapp") {
      window.open(
        `https://wa.me/?text=${enc(shareText + shareUrl)}`,
        "_blank",
      );
    } else if (channel === "facebook") {
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${enc(shareUrl)}&quote=${enc(item.title)}`,
        "_blank",
      );
    } else if (channel === "telegram") {
      window.open(
        `https://t.me/share/url?url=${enc(shareUrl)}&text=${enc(item.title)}`,
        "_blank",
      );
    } else if (channel === "copy") {
      navigator.clipboard.writeText(shareUrl);
      toast.success("Link copied");
    }
    setShareOpen(false);
  };

  const handleDownload = async () => {
    if (!posterRef.current) return;
    setDownloading(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(posterRef.current, {
        useCORS: true,
        scale: 2,
        backgroundColor: "#ffffff",
      });
      const link = document.createElement("a");
      link.download = `news_${Date.now()}.jpg`;
      link.href = canvas.toDataURL("image/jpeg", 0.95);
      link.click();
      toast.success("Poster downloaded");
    } catch (e) {
      console.error(e);
      toast.error("Download failed");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-slate-100 flex justify-center">
      <div className="w-full max-w-[480px] bg-background flex flex-col h-[100dvh] overflow-hidden">
        <div className="flex-1 overflow-y-auto pb-24">
          <div className="relative">
            <img
              src={item.image}
              alt={item.title}
              className="w-full h-72 object-cover"
            />
            <button
              onClick={() => setLocation("/home")}
              className="absolute top-3 left-3 bg-black/50 backdrop-blur text-white p-2 rounded-full"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="absolute top-3 right-3 bg-white/95 rounded-lg p-1.5 flex items-center gap-2 shadow-lg">
              <Logo className="w-7 h-7" />
              <div className="pr-1">
                <div className="text-[10px] font-bold text-secondary leading-none">
                  SSD & RTI TV SMART NEWS
                </div>
                <div className="text-[8px] text-muted-foreground mt-0.5">
                  పక్షపాతం లేదు వాస్తవాలు మాత్రమే
                </div>
              </div>
            </div>

            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent pt-12 pb-3 px-4">
              <span className="inline-block bg-primary text-primary-foreground text-xs font-bold px-2 py-0.5 rounded">
                {item.category}
              </span>
            </div>
          </div>

          <div className="p-4">
            <h1 className="text-xl font-bold leading-snug text-secondary">
              {item.title}
            </h1>
            <p className="mt-3 text-sm text-foreground leading-relaxed whitespace-pre-line">
              {item.description}
            </p>

            <div className="mt-6 border-y py-3 space-y-2 text-xs">
              <Row
                icon={<UserIcon className="w-3.5 h-3.5" />}
                label={`${item.reporterName} • ${item.reporterId}`}
              />
              <Row
                icon={<MapPin className="w-3.5 h-3.5" />}
                label={item.location}
              />
              <Row
                icon={<Clock className="w-3.5 h-3.5" />}
                label={formatDistanceToNow(item.timestamp, { addSuffix: true })}
              />
              <Row
                icon={<Eye className="w-3.5 h-3.5" />}
                label={`${item.views.toLocaleString()} views`}
              />
            </div>
          </div>

          <PosterTemplate ref={posterRef} item={item} />
        </div>

        <div className="border-t bg-card p-3 flex gap-2 shrink-0">
          <button
            onClick={openShare}
            className="flex-1 bg-secondary text-secondary-foreground rounded-lg py-2.5 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95"
          >
            <Share2 className="w-4 h-4" /> Share
          </button>
          <button
            onClick={() => {
              toggleSave(item.id);
              toast.success(isSaved ? "Removed from saved" : "Saved");
            }}
            className={`flex-1 rounded-lg py-2.5 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 border-2 ${
              isSaved
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-card text-foreground"
            }`}
          >
            <Bookmark
              className={`w-4 h-4 ${isSaved ? "fill-primary" : ""}`}
            />{" "}
            {isSaved ? "Saved" : "Save"}
          </button>
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="flex-1 bg-primary text-primary-foreground rounded-lg py-2.5 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 disabled:opacity-60"
          >
            <Download className="w-4 h-4" /> {downloading ? "..." : "Download"}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {shareOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShareOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-3"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              transition={{ type: "spring", damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl"
            >
              <div className="px-5 pt-4 pb-3 flex items-center justify-between border-b">
                <h3 className="font-bold text-sm">Share News</h3>
                <button
                  onClick={() => setShareOpen(false)}
                  className="text-muted-foreground p-1 rounded-full hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2 p-5">
                <ShareBtn
                  label="WhatsApp"
                  onClick={() => shareTo("whatsapp")}
                  bg="bg-[#25D366]"
                  icon={<MessageCircle className="w-5 h-5" />}
                />
                <ShareBtn
                  label="Facebook"
                  onClick={() => shareTo("facebook")}
                  bg="bg-[#1877F2]"
                  icon={<Facebook className="w-5 h-5" />}
                />
                <ShareBtn
                  label="Telegram"
                  onClick={() => shareTo("telegram")}
                  bg="bg-[#26A5E4]"
                  icon={<Send className="w-5 h-5" />}
                />
                <ShareBtn
                  label="Copy Link"
                  onClick={() => shareTo("copy")}
                  bg="bg-slate-700"
                  icon={<Link2 className="w-5 h-5" />}
                />
              </div>
              <div className="px-5 pb-4">
                <div className="bg-slate-50 border rounded-lg p-2.5 text-[11px] text-slate-600 break-all font-mono">
                  {shareUrl}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ShareBtn({
  label,
  onClick,
  bg,
  icon,
}: {
  label: string;
  onClick: () => void;
  bg: string;
  icon: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-1.5 active:scale-95"
    >
      <span
        className={`${bg} text-white w-12 h-12 rounded-full flex items-center justify-center shadow-md`}
      >
        {icon}
      </span>
      <span className="text-[10px] font-semibold text-slate-700">{label}</span>
    </button>
  );
}

function Row({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 text-muted-foreground">
      <span className="text-primary">{icon}</span>
      <span className="text-foreground">{label}</span>
    </div>
  );
}

const PosterTemplate = React.forwardRef<
  HTMLDivElement,
  { item: NonNullable<ReturnType<typeof useStore>["news"][number]> }
>(({ item }, ref) => {
  const dateStr = new Date(item.timestamp).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const initials = item.reporterName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <div
      ref={ref}
      style={{
        position: "fixed",
        left: "-99999px",
        top: 0,
        width: 1080,
        background: "#ffffff",
        fontFamily:
          "'Noto Sans Telugu', 'Inter', system-ui, -apple-system, sans-serif",
        color: "#0F172A",
        padding: 32,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: "100%",
          background: "#ffffff",
          borderRadius: 36,
          overflow: "hidden",
          boxShadow:
            "0 30px 60px rgba(15, 23, 42, 0.12), 0 8px 20px rgba(15, 23, 42, 0.06)",
          border: "1px solid #E2E8F0",
        }}
      >
        <div style={{ position: "relative", width: "100%" }}>
          <img
            src={item.image}
            alt=""
            crossOrigin="anonymous"
            style={{
              width: "100%",
              height: 880,
              objectFit: "cover",
              display: "block",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              padding: "100px 36px 28px",
              background:
                "linear-gradient(to top, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0) 100%)",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: 24,
            }}
          >
            <div style={{ color: "white", maxWidth: "55%" }}>
              <div
                style={{
                  fontSize: 30,
                  fontWeight: 800,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                  lineHeight: 1.1,
                }}
              >
                SSD & RTI SMART NEWS
              </div>
              <div
                style={{
                  fontSize: 22,
                  opacity: 0.92,
                  marginTop: 6,
                  fontWeight: 500,
                }}
              >
                పక్షపాతం లేదు వాస్తవాలు మాత్రమే
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
              }}
            >
              <div
                style={{
                  background: "#DC2626",
                  borderRadius: 14,
                  padding: "10px 14px",
                  color: "white",
                  textAlign: "center",
                  fontWeight: 800,
                  lineHeight: 1.1,
                  boxShadow: "0 6px 16px rgba(220,38,38,0.45)",
                }}
              >
                <div style={{ fontSize: 22, letterSpacing: 1 }}>SSD &amp; RTI</div>
                <div style={{ fontSize: 16, marginTop: 2 }}>AP &amp; TG</div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  gap: 4,
                  height: 44,
                }}
              >
                <div style={{ width: 8, height: 16, background: "#3B82F6", borderRadius: 2 }} />
                <div style={{ width: 8, height: 28, background: "#22C55E", borderRadius: 2 }} />
                <div style={{ width: 8, height: 22, background: "#EAB308", borderRadius: 2 }} />
                <div style={{ width: 8, height: 36, background: "#EF4444", borderRadius: 2 }} />
              </div>

              <div style={{ color: "white", lineHeight: 1.05 }}>
                <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: 1 }}>
                  SMART
                </div>
                <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: 1 }}>
                  NEWS
                </div>
                <div style={{ fontSize: 13, opacity: 0.9, marginTop: 4 }}>
                  AP &amp; TG TRUSTED NEWS.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ padding: "44px 48px 16px" }}>
          <h1
            style={{
              fontSize: 56,
              fontWeight: 800,
              lineHeight: 1.18,
              color: "#0F172A",
              margin: 0,
              letterSpacing: -0.5,
            }}
          >
            {item.title}
          </h1>

          <p
            style={{
              marginTop: 28,
              fontSize: 26,
              lineHeight: 1.55,
              color: "#1F2937",
              whiteSpace: "pre-line",
              textAlign: "justify",
              fontWeight: 400,
            }}
          >
            {item.description}
          </p>
        </div>

        <div
          style={{
            margin: "0 48px",
            borderTop: "1px solid #E2E8F0",
          }}
        />

        <div
          style={{
            padding: "28px 48px 44px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 84,
                height: 84,
                borderRadius: "50%",
                background:
                  "linear-gradient(135deg, #DC2626 0%, #0A2A5E 100%)",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 30,
                fontWeight: 800,
                boxShadow: "0 6px 14px rgba(15, 23, 42, 0.18)",
                border: "3px solid #ffffff",
              }}
            >
              {initials || "R"}
            </div>
            <div style={{ lineHeight: 1.3 }}>
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  color: "#0F172A",
                }}
              >
                {item.reporterName}
              </div>
              <div
                style={{
                  marginTop: 6,
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  fontSize: 18,
                  color: "#64748B",
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <CalSvg /> {dateStr}
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <PinSvg /> {item.location}
                </span>
              </div>
            </div>
          </div>

          <div
            style={{
              background: "#ffffff",
              border: "2px solid #E2E8F0",
              borderRadius: 999,
              padding: "12px 22px",
              display: "flex",
              alignItems: "center",
              gap: 12,
              boxShadow: "0 4px 10px rgba(15,23,42,0.05)",
            }}
          >
            <ShieldSvg />
            <div style={{ lineHeight: 1.1 }}>
              <div
                style={{
                  fontSize: 13,
                  letterSpacing: 2,
                  color: "#64748B",
                  fontWeight: 700,
                  textTransform: "uppercase",
                }}
              >
                Reporter ID
              </div>
              <div
                style={{
                  fontSize: 26,
                  fontWeight: 800,
                  color: "#DC2626",
                  marginTop: 2,
                  fontFamily: "Inter, sans-serif",
                }}
              >
                {item.reporterId}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
PosterTemplate.displayName = "PosterTemplate";

function CalSvg() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="5" width="18" height="16" rx="2" stroke="#DC2626" strokeWidth="2" />
      <path d="M3 9h18M8 3v4M16 3v4" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function PinSvg() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M12 22s7-7.58 7-13a7 7 0 10-14 0c0 5.42 7 13 7 13z" stroke="#DC2626" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="12" cy="9" r="2.5" stroke="#DC2626" strokeWidth="2" />
    </svg>
  );
}
function ShieldSvg() {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
      <path d="M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6l8-4z" fill="#DC2626" />
      <path d="M9.2 12.4l2 2 3.6-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
