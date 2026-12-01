import { createFileRoute } from "@tanstack/react-router";
import RegisterUserScreen from "@/screens/register-user";

export const Route = createFileRoute("/register/user")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Register | SSD & RTI TV AP & TG SMART NEWS" },
      { name: "description", content: "AP & TG trusted Telugu news — SSD & RTI TV SMART NEWS." },
      { property: "og:title", content: "Register | SSD & RTI TV AP & TG SMART NEWS" },
      { property: "og:description", content: "AP & TG trusted Telugu news — SSD & RTI TV SMART NEWS." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RegisterUserScreen,
});
