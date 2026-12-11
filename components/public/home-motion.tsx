"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useTranslation } from "@/components/i18n/language-provider";

const MotionContext = createContext({ paused: false, toggle: () => {} });
const entranceEasing = "cubic-bezier(0.23, 1, 0.32, 1)";

export function HomeMotion({ children, className }: {
  children: React.ReactNode;
  className: string;
}) {
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const revealed = useRef(new WeakSet<Element>());

  useEffect(() => {
    const container = root.current;
    if (!container || typeof window.matchMedia !== "function") return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Set<Animation>();
    let observer: IntersectionObserver | undefined;

    function settleActive() {
      animations.forEach(animation => animation.cancel());
      animations.clear();
    }

    function cancel() {
      observer?.disconnect();
      settleActive();
    }

    function reveal(element: Element, delay = 0) {
      if (revealed.current.has(element) || typeof element.animate !== "function") return;
      revealed.current.add(element);
      if (element.contains(document.activeElement)) return;
      const animation = element.animate([
        { opacity: 0, transform: "translateY(16px)" },
        { opacity: 1, transform: "translateY(0)" },
      ], { duration: 600, delay, easing: entranceEasing, fill: "backwards" });
      animations.add(animation);
      animation.onfinish = () => animations.delete(animation);
    }

    function start() {
      cancel();
      if (paused || preference.matches) return;
      container!.querySelectorAll("[data-entrance]").forEach((element, index) => reveal(element, index * 60));
      if (typeof IntersectionObserver === "undefined") return;
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          reveal(entry.target);
          observer?.unobserve(entry.target);
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -32px 0px" });
      container!.querySelectorAll("[data-reveal]").forEach(element => observer!.observe(element));
    }

    start();
    container.addEventListener("focusin", settleActive);
    preference.addEventListener("change", start);
    return () => {
      cancel();
      container.removeEventListener("focusin", settleActive);
      preference.removeEventListener("change", start);
    };
  }, [paused]);

  return (
    <MotionContext.Provider value={{ paused, toggle: () => setPaused(value => !value) }}>
      <div ref={root} className={className} data-motion-paused={paused}>{children}</div>
    </MotionContext.Provider>
  );
}

export function MotionToggle({ className }: { className: string }) {
  const { paused, toggle } = useContext(MotionContext);
  const { t } = useTranslation();
  const label = t(paused ? "Resume animations" : "Pause animations");
  return (
    <button type="button" className={className} onClick={toggle} aria-label={label} title={label} aria-pressed={paused}>
      {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
    </button>
  );
}
