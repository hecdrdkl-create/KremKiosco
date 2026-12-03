import { useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Hummingbird } from "./art/Hummingbird";

interface Props {
  flightId: number;
  onDone: () => void;
}

const MOTES = [
  { offset: "3vw", dy: "-10px", size: 6, delay: 0.06, star: true },
  { offset: "7vw", dy: "9px", size: 4, delay: 0.18, star: false },
  { offset: "11vw", dy: "-4px", size: 5, delay: 0.3, star: true },
  { offset: "15vw", dy: "11px", size: 3.5, delay: 0.42, star: false },
];

/**
 * Entrada pausada del colibrí al abrir un perfume: cruza en arco,
 * frena en el aire con batida visible y se desvanece justo cuando
 * el colibrí de la Cámara Olfativa toma el relevante para libar el aroma.
 */
export function HummingbirdFlight({ flightId, onDone }: Props) {
  const variant = flightId % 2;
  const reduceMotion = useReducedMotion();

  // Con movimiento reducido no hay cruce: la cámara aparece y su colibrí toma el relevo.
  useEffect(() => {
    if (reduceMotion) onDone();
  }, [reduceMotion, onDone]);

  if (reduceMotion) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      <motion.div
        className="fixed left-0 top-0"
        initial={{
          x: "104vw",
          y: variant === 0 ? "66vh" : "22vh",
          rotate: variant === 0 ? -18 : 14,
          scale: 0.86,
          opacity: 0,
        }}
        animate={{
          x: ["104vw", "78vw", "56vw", "40vw", "32vw"],
          y: variant === 0 ? ["66vh", "50vh", "38vh", "33vh", "31vh"] : ["22vh", "26vh", "30vh", "32vh", "31vh"],
          rotate: variant === 0 ? [-18, -10, 2, 12, 14] : [14, 8, 10, 12, 14],
          scale: [0.86, 0.98, 1.05, 1.06, 0.98],
          opacity: [0, 1, 1, 1, 0],
        }}
        transition={{
          duration: 2,
          times: [0, 0.28, 0.56, 0.82, 1],
          ease: ["easeOut", "easeInOut", "easeInOut", "easeInOut"],
        }}
        onAnimationComplete={onDone}
      >
        {/* micro-flotación del vuelo estacionario, visible durante la frenada */}
        <motion.div
          animate={{ y: [0, -7, 0, 6, 0], rotate: [0, -2, 0, 2, 0] }}
          transition={{ duration: 1.15, repeat: Infinity, ease: "easeInOut" }}
          className="relative w-[clamp(92px,11.5vw,156px)]"
        >
          <Hummingbird
            pose="hover"
            beat="vivid"
            direction="left"
            sparkle
            glow
            flow
            strokeWidth={1.05}
            className="w-full drop-shadow-[0_12px_22px_rgba(4,99,7,0.3)]"
          />
          {MOTES.map((m, i) => (
            <motion.span
              key={i}
              className="absolute top-1/2"
              style={{
                width: m.size,
                height: m.size,
                marginTop: m.dy,
                left: `calc(100% + ${m.offset})`,
              }}
              initial={{ opacity: 0, scale: 0.3 }}
              animate={{ opacity: [0, 0.9, 0], scale: [0.3, 1.1, 0.2] }}
              transition={{ duration: 1, delay: m.delay, ease: "easeOut" }}
            >
              {m.star ? (
                <svg viewBox="0 0 10 10" width={m.size} height={m.size} aria-hidden>
                  <path d="M5 0 Q5.9 4.1 10 5 Q5.9 5.9 5 10 Q4.1 5.9 0 5 Q4.1 4.1 5 0 Z" fill="#F3DF9E" />
                </svg>
              ) : (
                <span className="block h-full w-full rotate-45 bg-goldline/85" />
              )}
            </motion.span>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}
