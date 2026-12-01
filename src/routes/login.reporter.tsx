import { createFileRoute } from "@tanstack/react-router";
import LoginReporterScreen from "@/screens/login-reporter";

export const Route = createFileRoute("/login/reporter")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Reporter Login | SSD & RTI TV AP & TG SMART NEWS" },
      { name: "description", content: "AP & TG trusted Telugu news — SSD & RTI TV SMART NEWS." },
      { property: "og:title", content: "Reporter Login | SSD & RTI TV AP & TG SMART NEWS" },
      { property: "og:description", content: "AP & TG trusted Telugu news — SSD & RTI TV SMART NEWS." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginReporterScreen,
});
