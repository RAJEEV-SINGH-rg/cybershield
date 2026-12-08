import React, { useState } from "react";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Skiper 99 Animated Icons — Smooth interactive micro-animations
 * From Skiper UI (https://skiper-ui.com/components)
 *
 * License & Usage:
 * - Free to use and modify in both personal and commercial projects.
 * - Attribution to Skiper UI (https://skiper-ui.com)
 */

export const SkiperArrowIcon = ({ className }: { className?: string }) => {
  return (
    <div
      className={cn(
        "group inline-flex cursor-pointer items-center justify-center text-current",
        className
      )}
    >
      <div className="relative flex items-center justify-center">
        <ChevronRight className="h-4 w-4 transition-all duration-300 ease-out group-hover:translate-x-1" />
        <div className="absolute right-[8px] h-[2px] w-2.5 origin-right scale-x-0 rounded-full bg-current transition-all duration-300 ease-out group-hover:right-[6px] group-hover:scale-x-100" />
      </div>
    </div>
  );
};

export const SkiperMenuIcon = ({
  isOpen = false,
  onClick,
  className,
}: {
  isOpen?: boolean;
  onClick?: () => void;
  className?: string;
}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const active = onClick ? isOpen : internalOpen;

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      setInternalOpen(!internalOpen);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Toggle Navigation Menu"
      className={cn(
        "group relative flex size-9 cursor-pointer items-center justify-center rounded-lg hover:bg-[var(--card)] transition-colors",
        className
      )}
    >
      <div className="relative flex size-4 items-center justify-center">
        <motion.div
          animate={{ y: active ? 0 : "-4px", rotate: active ? 45 : 0 }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
          className="absolute h-0.5 w-full rounded-full bg-current"
        />
        <motion.div
          animate={{ opacity: active ? 0 : 1 }}
          transition={{ duration: 0.15 }}
          className="absolute h-0.5 w-full rounded-full bg-current"
        />
        <motion.div
          animate={{ y: active ? 0 : "4px", rotate: active ? -45 : 0 }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
          className="absolute h-0.5 w-full rounded-full bg-current"
        />
      </div>
    </button>
  );
};
