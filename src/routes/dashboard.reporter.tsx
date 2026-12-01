import { createFileRoute } from "@tanstack/react-router";
import DashboardReporterScreen from "@/screens/dashboard-reporter";

export const Route = createFileRoute("/dashboard/reporter")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Reporter Dashboard | SSD & RTI TV AP & TG SMART NEWS" },
      { name: "description", content: "AP & TG trusted Telugu news — SSD & RTI TV SMART NEWS." },
      { property: "og:title", content: "Reporter Dashboard | SSD & RTI TV AP & TG SMART NEWS" },
      { property: "og:description", content: "AP & TG trusted Telugu news — SSD & RTI TV SMART NEWS." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardReporterScreen,
});
