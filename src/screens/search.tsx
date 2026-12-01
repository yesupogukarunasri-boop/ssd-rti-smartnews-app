// @ts-nocheck -- original screen ported from the previous app; data access is typed in src/lib.
import React, { useMemo, useState } from "react";
import { Layout } from "@/components/Layout";
import { NewsCard } from "@/components/NewsCard";
import { useStore } from "@/lib/store";
import { Search as SearchIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";

const TIME_FILTERS = [
  { id: "all", label: "All" },
  { id: "hour", label: "Last hour" },
  { id: "today", label: "Today" },
  { id: "week", label: "This week" },
  { id: "month", label: "This month" },
  { id: "year", label: "This year" },
] as const;

const CATEGORIES = [
  "All", "రాజకీయాలు", "టెక్నాలజీ", "క్రీడలు", "సినిమా",
  "వ్యాపారం", "నేరాలు", "వాతావరణం", "జాతీయ", "తెలంగాణ",
  "ఆంధ్రప్రదేశ్", "విద్య", "హెల్త్",
];

export default function SearchPage() {
  const { news } = useStore();
  const [query, setQuery] = useState("");
  const [time, setTime] = useState<typeof TIME_FILTERS[number]["id"]>("all");
  const [category, setCategory] = useState("All");
  const [location, setLocation] = useState("");

  const results = useMemo(() => {
    const now = Date.now();
    const windows: Record<string, number> = {
      all: Infinity,
      hour: 1000 * 60 * 60,
      today: 1000 * 60 * 60 * 24,
      week: 1000 * 60 * 60 * 24 * 7,
      month: 1000 * 60 * 60 * 24 * 30,
      year: 1000 * 60 * 60 * 24 * 365,
    };
    const win = windows[time];
    const q = query.trim().toLowerCase();
    const loc = location.trim().toLowerCase();

    return news
      .filter((n) => n.status === "approved")
      .filter((n) => (category === "All" ? true : n.category === category))
      .filter((n) => (win === Infinity ? true : now - n.timestamp <= win))
      .filter((n) =>
        loc ? n.location.toLowerCase().includes(loc) : true,
      )
      .filter((n) =>
        q
          ? n.title.toLowerCase().includes(q) ||
            n.description.toLowerCase().includes(q) ||
            n.category.toLowerCase().includes(q)
          : true,
      )
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [news, query, time, category, location]);

  return (
    <Layout>
      <div className="flex flex-col">
        <div className="bg-primary text-primary-foreground px-4 pt-3 pb-4 sticky top-0 z-20">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="శోధన / Search News"
              className="w-full bg-white text-foreground placeholder:text-muted-foreground pl-9 pr-9 py-2.5 rounded-full text-sm shadow-md focus:outline-none focus:ring-2 focus:ring-yellow-300"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
            {TIME_FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setTime(f.id)}
                className={cn(
                  "px-3 py-1 text-xs rounded-full whitespace-nowrap font-medium transition-colors",
                  time === f.id
                    ? "bg-white text-primary"
                    : "bg-white/15 text-white border border-white/30",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-card border-b px-3 py-3 flex flex-col gap-2">
          <div className="flex gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="flex-1 bg-background border rounded-lg px-3 py-2 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location"
              className="flex-1 bg-background border rounded-lg px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="px-3 py-3 text-xs text-muted-foreground">
          {results.length} {results.length === 1 ? "result" : "results"}
        </div>

        <div className="flex flex-col gap-3 px-3 pb-6">
          {results.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground text-sm">
              <SearchIcon className="w-10 h-10 mx-auto mb-3 opacity-40" />
              No news found. Try different keywords or filters.
            </div>
          ) : (
            results.map((n) => <NewsCard key={n.id} news={n} />)
          )}
        </div>
      </div>
    </Layout>
  );
}
