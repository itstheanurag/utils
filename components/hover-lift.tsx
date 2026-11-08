"use client";

import { motion, useReducedMotion } from "motion/react";

/**
 * Small spring-based lift used around links and cards. The wrapper takes
 * the layout classes so the link itself stays a normal anchor.
 */
export function HoverLift({
  children,
  className,
  distance = 3,
}: {
  children: React.ReactNode;
  className?: string;
  distance?: number;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      whileHover={reduce ? undefined : { y: -distance }}
      whileTap={reduce ? undefined : { scale: 0.995 }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
    >
      {children}
    </motion.div>
  );
}
