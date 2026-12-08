import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Skiper 58 TextRoll — Staggered character roll animation on hover
 * From Skiper UI (https://skiper-ui.com/components)
 *
 * License & Usage:
 * - Free to use and modify in both personal and commercial projects.
 * - Attribution to Skiper UI (https://skiper-ui.com)
 */

interface TextRollProps {
  children: string;
  className?: string;
  center?: boolean;
  stagger?: number;
}

export const TextRoll: React.FC<TextRollProps> = ({
  children,
  className,
  center = false,
  stagger = 0.025,
}) => {
  const letters = children.split("");

  return (
    <motion.span
      initial="initial"
      whileHover="hovered"
      className={cn("relative inline-block overflow-hidden cursor-pointer select-none", className)}
      style={{
        lineHeight: "1.1",
      }}
    >
      {/* Front / Top Layer */}
      <span className="inline-block">
        {letters.map((char, index) => {
          const delay = center
            ? stagger * Math.abs(index - (letters.length - 1) / 2)
            : stagger * index;

          return (
            <motion.span
              key={index}
              variants={{
                initial: { y: 0 },
                hovered: { y: "-100%" },
              }}
              transition={{
                ease: [0.33, 1, 0.68, 1],
                duration: 0.35,
                delay,
              }}
              className="inline-block"
            >
              {char === " " ? "\u00A0" : char}
            </motion.span>
          );
        })}
      </span>

      {/* Behind / Bottom Layer */}
      <span className="absolute inset-0 inline-block">
        {letters.map((char, index) => {
          const delay = center
            ? stagger * Math.abs(index - (letters.length - 1) / 2)
            : stagger * index;

          return (
            <motion.span
              key={index}
              variants={{
                initial: { y: "100%" },
                hovered: { y: 0 },
              }}
              transition={{
                ease: [0.33, 1, 0.68, 1],
                duration: 0.35,
                delay,
              }}
              className="inline-block"
            >
              {char === " " ? "\u00A0" : char}
            </motion.span>
          );
        })}
      </span>
    </motion.span>
  );
};
