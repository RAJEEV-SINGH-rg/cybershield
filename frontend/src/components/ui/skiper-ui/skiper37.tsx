import React, { useEffect, useState } from "react";
import { useSpring, motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Skiper 37 AnimatedNumber — Smooth spring-physics number counter
 * From Skiper UI (https://skiper-ui.com/components)
 *
 * License & Usage:
 * - Free to use and modify in both personal and commercial projects.
 * - Attribution to Skiper UI (https://skiper-ui.com)
 */

interface AnimatedNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  duration?: number;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  prefix = "",
  suffix = "",
  className,
  duration = 800,
}) => {
  const [displayValue, setDisplayValue] = useState(0);

  const springValue = useSpring(0, {
    stiffness: 75,
    damping: 15,
    mass: 1,
  });

  useEffect(() => {
    springValue.set(value);
  }, [value, springValue]);

  useEffect(() => {
    const unsubscribe = springValue.on("change", (latest) => {
      setDisplayValue(Math.round(latest));
    });
    return () => unsubscribe();
  }, [springValue]);

  return (
    <motion.span
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: duration / 1000 }}
      className={cn("inline-flex items-baseline font-mono tracking-tight", className)}
    >
      {prefix}
      <span>{displayValue.toLocaleString()}</span>
      {suffix}
    </motion.span>
  );
};
