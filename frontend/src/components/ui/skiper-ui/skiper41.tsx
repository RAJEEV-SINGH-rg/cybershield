import React from "react";
import { cn } from "@/lib/utils";

/**
 * Skiper 41 ProgressiveBlur — Multi-stop gradient blur overlay
 * Inspired by Rauno's design system & Skiper UI (https://skiper-ui.com/components)
 *
 * License & Usage:
 * - Free to use and modify in both personal and commercial projects.
 * - Attribution to Skiper UI (https://skiper-ui.com)
 */

export interface ProgressiveBlurProps {
  className?: string;
  backgroundColor?: string;
  position?: "top" | "bottom";
  height?: string;
  blurAmount?: string;
}

export const ProgressiveBlur: React.FC<ProgressiveBlurProps> = ({
  className = "",
  backgroundColor = "var(--background)",
  position = "top",
  height = "80px",
  blurAmount = "8px",
}) => {
  const isTop = position === "top";

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute left-0 w-full select-none z-10", className)}
      style={{
        [isTop ? "top" : "bottom"]: 0,
        height,
        background: isTop
          ? `linear-gradient(to top, transparent, ${backgroundColor})`
          : `linear-gradient(to bottom, transparent, ${backgroundColor})`,
        maskImage: isTop
          ? `linear-gradient(to bottom, ${backgroundColor} 40%, transparent)`
          : `linear-gradient(to top, ${backgroundColor} 40%, transparent)`,
        WebkitMaskImage: isTop
          ? `linear-gradient(to bottom, ${backgroundColor} 40%, transparent)`
          : `linear-gradient(to top, ${backgroundColor} 40%, transparent)`,
        WebkitBackdropFilter: `blur(${blurAmount})`,
        backdropFilter: `blur(${blurAmount})`,
      }}
    />
  );
};
