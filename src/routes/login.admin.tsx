import { createFileRoute } from "@tanstack/react-router";
import LoginAdminScreen from "@/screens/login-admin";

export const Route = createFileRoute("/login/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin Login | SSD & RTI TV AP & TG SMART NEWS" },
      { name: "description", content: "AP & TG trusted Telugu news — SSD & RTI TV SMART NEWS." },
      { property: "og:title", content: "Admin Login | SSD & RTI TV AP & TG SMART NEWS" },
      { property: "og:description", content: "AP & TG trusted Telugu news — SSD & RTI TV SMART NEWS." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginAdminScreen,
});
