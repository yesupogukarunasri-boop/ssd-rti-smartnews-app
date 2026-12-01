import React from "react";
import { cn } from "@/lib/utils";
import logoAsset from "@/assets/logo.jpg.asset.json";

// Original uploaded logo, shown exactly as provided (never cropped or recoloured).
export function Logo({ className, style, variant = "default" }: { className?: string; style?: React.CSSProperties; variant?: "default" | "white-bg" }) {
  return (
    <div style={style} className={cn("relative flex items-center justify-center shrink-0", variant === "white-bg" && "bg-white rounded-md p-1", className)}>
      <img src={logoAsset.url} alt="SSD & RTI TV AP & TG SMART NEWS" className="object-contain h-full w-auto" />
    </div>
  );
}
