import { createFileRoute } from "@tanstack/react-router";
import RegisterReporterScreen from "@/screens/register-reporter";

export const Route = createFileRoute("/register/reporter")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Become a Reporter | SSD & RTI TV AP & TG SMART NEWS" },
      { name: "description", content: "AP & TG trusted Telugu news — SSD & RTI TV SMART NEWS." },
      { property: "og:title", content: "Become a Reporter | SSD & RTI TV AP & TG SMART NEWS" },
      { property: "og:description", content: "AP & TG trusted Telugu news — SSD & RTI TV SMART NEWS." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RegisterReporterScreen,
});
