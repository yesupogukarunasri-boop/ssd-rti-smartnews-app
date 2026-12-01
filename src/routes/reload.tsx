import { createFileRoute } from "@tanstack/react-router";
import ReloadScreen from "@/screens/reload";

export const Route = createFileRoute("/reload")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Refreshing | SSD & RTI TV AP & TG SMART NEWS" },
      { name: "description", content: "AP & TG trusted Telugu news — SSD & RTI TV SMART NEWS." },
      { property: "og:title", content: "Refreshing | SSD & RTI TV AP & TG SMART NEWS" },
      { property: "og:description", content: "AP & TG trusted Telugu news — SSD & RTI TV SMART NEWS." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReloadScreen,
});
