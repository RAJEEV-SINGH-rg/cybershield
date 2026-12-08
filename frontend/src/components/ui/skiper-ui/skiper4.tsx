import React, { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Skiper 4 Theme Toggle Buttons — React + Framer Motion
 * Recreated from Skiper UI (https://skiper-ui.com/components)
 *
 * License & Usage:
 * - Free to use and modify in both personal and commercial projects.
 * - Attribution to Skiper UI (https://skiper-ui.com)
 */

interface ThemeToggleProps {
  className?: string;
  isDark?: boolean;
  onToggle?: (isDark: boolean) => void;
}

export const ThemeToggleButton: React.FC<ThemeToggleProps> = ({
  className = "",
  isDark: controlledDark,
  onToggle,
}) => {
  const [internalDark, setInternalDark] = useState(true);
  const isDark = controlledDark !== undefined ? controlledDark : internalDark;

  const handleToggle = () => {
    const next = !isDark;
    setInternalDark(next);
    if (onToggle) onToggle(next);
  };

  return (
    <button
      type="button"
      aria-label="Toggle visual mode"
      className={cn(
        "relative flex size-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:border-[var(--primary)] transition-all duration-200 active:scale-95",
        className
      )}
      onClick={handleToggle}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        fill="currentColor"
        strokeLinecap="round"
        viewBox="0 0 32 32"
        className="size-4.5"
      >
        <clipPath id="skiper-theme-clip">
          <motion.path
            animate={{ y: isDark ? 10 : 0, x: isDark ? -12 : 0 }}
            transition={{ ease: "easeInOut", duration: 0.35 }}
            d="M0-5h30a1 1 0 0 0 9 13v24H0Z"
          />
        </clipPath>
        <g clipPath="url(#skiper-theme-clip)">
          <motion.circle
            animate={{ r: isDark ? 9 : 7 }}
            transition={{ ease: "easeInOut", duration: 0.35 }}
            cx="16"
            cy="16"
          />
          <motion.g
            animate={{
              rotate: isDark ? -100 : 0,
              scale: isDark ? 0.4 : 1,
              opacity: isDark ? 0 : 1,
            }}
            transition={{ ease: "easeInOut", duration: 0.35 }}
            stroke="currentColor"
            strokeWidth="1.75"
          >
            <path d="M16 5.5v-4" />
            <path d="M16 30.5v-4" />
            <path d="M1.5 16h4" />
            <path d="M26.5 16h4" />
            <path d="m23.4 8.6 2.8-2.8" />
            <path d="m5.7 26.3 2.9-2.9" />
            <path d="m5.8 5.8 2.8 2.8" />
            <path d="m23.4 23.4 2.9 2.9" />
          </motion.g>
        </g>
      </svg>
    </button>
  );
};
