import { motion } from "motion/react";
import { SILK } from "../../lib/draw";
import { cn } from "../../utils/cn";

/** Barra fina dorada con marcador en rombo (vista de tarjeta).
 *  El relleno crece con scaleX (transform, sin reflow) y el rombo aparece
 *  ya situado en su posición final: animar `width`/`left` recalcularía el
 *  layout en cada fotograma. */
export function Meter({
  label,
  value,
  className,
  light = false,
}: {
  label: string;
  value: number;
  className?: string;
  light?: boolean;
}) {
  const pct = `${value * 10}%`;
  return (
    <div className={className}>
      <div className="mb-2 flex items-baseline justify-between">
        <span className={cn("eyebrow text-[0.58rem]", light ? "text-oldgold" : "text-bronze")}>{label}</span>
        <span className={cn("font-serif text-sm italic", light ? "text-goldline" : "text-gilt")}>{value}/10</span>
      </div>
      <div className={cn("relative h-[2px] w-full", light ? "bg-goldline/25" : "bg-oldgold/25")}>
        <motion.div
          className="absolute inset-0 origin-left bg-gradient-to-r from-oldgold to-champagne"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: value / 10 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: SILK, delay: 0.15 }}
        />
        <motion.span
          className="absolute -top-[3px] h-2 w-2 -translate-x-1/2 rotate-45 bg-champagne"
          style={{ left: pct }}
          initial={{ opacity: 0, scale: 0.4 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, ease: SILK, delay: 0.55 }}
        />
      </div>
    </div>
  );
}

/** Diez rombos que se encienden uno a uno (cámara olfativa). */
export function TickMeter({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2 sm:gap-2.5", className)} role="img" aria-label={`${value} de 10`}>
      {Array.from({ length: 10 }, (_, i) => {
        const on = i < value;
        return (
          <motion.span
            key={i}
            className={cn("block h-3 w-3 rotate-45 border sm:h-3.5 sm:w-3.5", on ? "border-champagne bg-champagne" : "border-oldgold/40 bg-transparent")}
            initial={{ opacity: 0, scale: 0.4 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, ease: SILK, delay: 0.05 + i * 0.045 }}
          />
        );
      })}
    </div>
  );
}