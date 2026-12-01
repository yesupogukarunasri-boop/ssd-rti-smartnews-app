import { createFileRoute } from "@tanstack/react-router";
import DashboardAdminScreen from "@/screens/dashboard-admin";

export const Route = createFileRoute("/dashboard/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin Dashboard | SSD & RTI TV AP & TG SMART NEWS" },
      { name: "description", content: "AP & TG trusted Telugu news — SSD & RTI TV SMART NEWS." },
      { property: "og:title", content: "Admin Dashboard | SSD & RTI TV AP & TG SMART NEWS" },
      { property: "og:description", content: "AP & TG trusted Telugu news — SSD & RTI TV SMART NEWS." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardAdminScreen,
});
