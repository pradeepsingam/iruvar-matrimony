import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { HomeMotion, MotionToggle } from "@/components/public/home-motion";
import { LanguageProvider } from "@/components/i18n/language-provider";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function mockMotion(reduced = false) {
  const cancel = vi.fn();
  const animate = vi.fn(() => ({ cancel, onfinish: null }));
  const disconnect = vi.fn();
  const observe = vi.fn();
  const unobserve = vi.fn();
  let notify: IntersectionObserverCallback = () => {};
  vi.stubGlobal("matchMedia", () => ({ matches: reduced, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: IntersectionObserverCallback) { notify = callback; }
    observe = observe;
    unobserve = unobserve;
    disconnect = disconnect;
  });
  // Restored by afterEach; no browser animation implementation is needed in jsdom.
  const original = Object.getOwnPropertyDescriptor(Element.prototype, "animate");
  Object.defineProperty(Element.prototype, "animate", { configurable: true, value: animate });
  return { cancel, animate, disconnect, observe, unobserve, original, notify: (target: Element) => notify([{ isIntersecting: true, target } as IntersectionObserverEntry], {} as IntersectionObserver) };
}

function restoreAnimation(original?: PropertyDescriptor) {
  if (original) Object.defineProperty(Element.prototype, "animate", original);
  else Reflect.deleteProperty(Element.prototype, "animate");
}

describe("Homepage motion", () => {
  it("reveals each section once and pauses without clearing a form or replaying the entrance", () => {
    const motion = mockMotion();
    try {
      render(<HomeMotion className="home"><h1 data-entrance>Iruvar</h1><h2 data-reveal>Steps</h2><input aria-label="Email" defaultValue="member@example.com" /><MotionToggle className="toggle" /></HomeMotion>);
      expect(motion.animate).toHaveBeenCalledTimes(1);
      const section = screen.getByText("Steps");
      motion.notify(section);
      motion.notify(section);
      expect(motion.animate).toHaveBeenCalledTimes(2);
      fireEvent.click(screen.getByRole("button", { name: "Pause animations" }));
      expect(motion.cancel).toHaveBeenCalled();
      expect(motion.disconnect).toHaveBeenCalled();
      expect(screen.getByLabelText("Email")).toHaveValue("member@example.com");
      expect(screen.getByRole("button", { name: "Resume animations" })).toHaveAttribute("aria-pressed", "true");
      fireEvent.click(screen.getByRole("button", { name: "Resume animations" }));
      expect(motion.animate).toHaveBeenCalledTimes(2);
    } finally { restoreAnimation(motion.original); }
  });

  it("keeps content visible and does not start animations when reduced motion is requested", () => {
    const motion = mockMotion(true);
    try {
      render(<HomeMotion className="home"><h1 data-entrance>Iruvar</h1><p data-reveal>Registration</p></HomeMotion>);
      expect(screen.getByRole("heading", { name: "Iruvar" })).toBeVisible();
      expect(screen.getByText("Registration")).toBeVisible();
      expect(motion.animate).not.toHaveBeenCalled();
      expect(motion.observe).not.toHaveBeenCalled();
    } finally { restoreAnimation(motion.original); }
  });

  it("provides Tamil names for the motion control", () => {
    const motion = mockMotion();
    try {
      render(<LanguageProvider initialLocale="ta"><HomeMotion className="home"><MotionToggle className="toggle" /></HomeMotion></LanguageProvider>);
      fireEvent.click(screen.getByRole("button", { name: "அசைவுகளை நிறுத்துங்கள்" }));
      expect(screen.getByRole("button", { name: "அசைவுகளைத் தொடருங்கள்" })).toBeVisible();
    } finally { restoreAnimation(motion.original); }
  });
});
