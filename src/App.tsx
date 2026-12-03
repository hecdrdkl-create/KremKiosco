import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import type { Perfume } from "./data";
import { createLenis, getLenis, scrollToId } from "./lib/lenis";
import { Atelier } from "./components/atelier/Atelier";
import { Explorer } from "./components/Explorer";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { HummingbirdFlight } from "./components/HummingbirdFlight";
import { NewArrivals } from "./components/NewArrivals";
import { Screensaver } from "./components/Screensaver";
import { ScentChamber } from "./components/perfume/ScentChamber";

/**
 * Inactividad que activa la pantalla de espera: exactamente 5 minutos.
 * Para pruebas puede acortarse con ?idle=<segundos> (mínimo 5) en la URL.
 */
export const IDLE_MS = (() => {
  const raw = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("idle") : null;
  const secs = raw ? Number(raw) : NaN;
  return Number.isFinite(secs) && secs >= 5 ? secs * 1000 : 5 * 60 * 1000;
})();

export default function App() {
  const [perfume, setPerfume] = useState<Perfume | null>(null);
  const [saver, setSaver] = useState(false);
  const [atelier, setAtelier] = useState(false);
  const [flight, setFlight] = useState({ id: 0, on: false });
  const fly = useCallback(() => setFlight((f) => ({ id: f.id + 1, on: true })), []);
  const lastActivity = useRef(Date.now());
  const autoTriggered = useRef(false);

  // Desplazamiento sedoso
  useEffect(() => createLenis(), []);

  // Bloqueo del scroll de la página mientras hay una capa abierta
  useEffect(() => {
    const lenis = getLenis();
    if (perfume || saver || atelier) lenis?.stop();
    else lenis?.start();
  }, [perfume, saver, atelier]);

  // Monitor de inactividad (puntero, toques, scroll, teclado)
  useEffect(() => {
    const mark = () => {
      lastActivity.current = Date.now();
    };
    const events = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll", "click"];
    events.forEach((e) => window.addEventListener(e, mark, { passive: true, capture: true }));
    const timer = window.setInterval(() => {
      if (!saver && Date.now() - lastActivity.current >= IDLE_MS) {
        autoTriggered.current = true;
        setSaver(true);
      }
    }, 1000);
    return () => {
      events.forEach((e) => window.removeEventListener(e, mark, true));
      window.clearInterval(timer);
    };
  }, [saver]);

  const openPerfume = useCallback(
    (p: Perfume) => {
      setPerfume(p);
      fly();
    },
    [fly]
  );

  const closeChamber = useCallback(() => setPerfume(null), []);

  const startSaver = useCallback(() => {
    autoTriggered.current = false;
    setSaver(true);
  }, []);

  const exitSaver = useCallback(() => {
    lastActivity.current = Date.now();
    setSaver(false);
    // Tras una inactividad real, el kiosco vuelve a la portada para el siguiente visitante.
    if (autoTriggered.current) {
      autoTriggered.current = false;
      setPerfume(null);
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, []);

  return (
    <div className="min-h-screen bg-ivory text-ink">
      <Header
        onNavigate={(id) => (id === "inicio" ? window.scrollTo({ top: 0, behavior: "smooth" }) : scrollToId(id))}
        onScreensaver={startSaver}
        onAtelier={() => setAtelier(true)}
      />
      <main>
        <Hero
          onExplore={() => scrollToId("explorar")}
          onNews={() => scrollToId("nuevos")}
          onAtelier={() => setAtelier(true)}
        />
        <NewArrivals onOpen={openPerfume} />
        <Explorer onOpen={openPerfume} onOpenAtelier={() => setAtelier(true)} />
      </main>
      <Footer onScreensaver={startSaver} />

      <AnimatePresence>
        {perfume && (
          <ScentChamber
            key="chamber"
            perfume={perfume}
            onClose={closeChamber}
            onSelect={openPerfume}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>{saver && <Screensaver key="saver" onExit={exitSaver} />}</AnimatePresence>

      <AnimatePresence>
        {atelier && (
          <Atelier
            key="atelier"
            onClose={() => setAtelier(false)}
            onOpen={(p) => {
              setAtelier(false);
              openPerfume(p);
            }}
          />
        )}
      </AnimatePresence>

      {flight.on && (
        <HummingbirdFlight
          key={flight.id}
          flightId={flight.id}
          onDone={() => setFlight((f) => ({ ...f, on: false }))}
        />
      )}
    </div>
  );
}
