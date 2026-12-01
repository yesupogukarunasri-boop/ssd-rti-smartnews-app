import { createFileRoute } from "@tanstack/react-router";
import VideosScreen from "@/screens/videos";

export const Route = createFileRoute("/videos")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Videos | SSD & RTI TV AP & TG SMART NEWS" },
      { name: "description", content: "AP & TG trusted Telugu news — SSD & RTI TV SMART NEWS." },
      { property: "og:title", content: "Videos | SSD & RTI TV AP & TG SMART NEWS" },
      { property: "og:description", content: "AP & TG trusted Telugu news — SSD & RTI TV SMART NEWS." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VideosScreen,
});
