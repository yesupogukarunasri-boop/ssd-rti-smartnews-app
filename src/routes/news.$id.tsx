import { createFileRoute } from "@tanstack/react-router";
import NewsDetailScreen from "@/screens/news-detail";

export const Route = createFileRoute("/news/$id")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "News | SSD & RTI TV AP & TG SMART NEWS" },
      { name: "description", content: "AP & TG trusted Telugu news — SSD & RTI TV SMART NEWS." },
      { property: "og:title", content: "News | SSD & RTI TV AP & TG SMART NEWS" },
      { property: "og:description", content: "AP & TG trusted Telugu news — SSD & RTI TV SMART NEWS." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NewsDetailScreen,
});
