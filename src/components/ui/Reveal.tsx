import type { ReactNode } from "react";
import { motion } from "motion/react";
import { SILK } from "../../lib/draw";

/** Aparición suave al entrar en el campo visual. */
export function Reveal({
  children,
  delay = 0,
  y = 18,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 1.2, ease: SILK, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Texto que se desvela palabra a palabra, como un aroma que se disipa en el aire. */
export function Whisper({
  text,
  className,
  delay = 0,
  step = 0.035,
}: {
  text: string;
  className?: string;
  delay?: number;
  step?: number;
}) {
  const words = text.split(" ");
  return (
    <motion.p
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
      transition={{ staggerChildren: step, delayChildren: delay }}
    >
      {words.map((w, i) => (
        <motion.span
          key={i}
          className="inline-block whitespace-pre"
          variants={{
            hidden: { opacity: 0, filter: "blur(7px)", y: 6 },
            show: { opacity: 1, filter: "blur(0px)", y: 0, transition: { duration: 1.1, ease: SILK } },
          }}
        >
          {w}
          {i < words.length - 1 ? " " : ""}
        </motion.span>
      ))}
    </motion.p>
  );
}
