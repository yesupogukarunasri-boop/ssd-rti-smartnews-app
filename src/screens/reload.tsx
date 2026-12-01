// @ts-nocheck -- original screen ported from the previous app; data access is typed in src/lib.
import React, { useEffect } from "react";
import { useLocation } from "@/lib/router-compat";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function Reload() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    const timer = setTimeout(() => {
      toast.success("News refreshed", { description: "Latest updates have been loaded." });
      setLocation("/home");
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center bg-background flex-col gap-4">
      <Loader2 className="w-12 h-12 text-primary animate-spin" />
      <h2 className="text-lg font-bold text-secondary">తాజా వార్తలు వస్తున్నాయి...</h2>
      <p className="text-muted-foreground text-sm">Refreshing latest news</p>
    </div>
  );
}
