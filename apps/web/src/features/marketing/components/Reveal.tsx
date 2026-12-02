import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { EASE_OUT_QUART } from "@/lib/motion";

/**
 * Fade-up on first scroll into view. 300ms, transform + opacity only, and a
 * static render under reduced motion.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 16,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const reduce = usePrefersReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.3, ease: EASE_OUT_QUART, delay }}
    >
      {children}
    </motion.div>
  );
}
