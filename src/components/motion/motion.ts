"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

// Keep both in step with --ease-out and --motion-exit in tokens.css.
const EASE_OUT = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const EXIT_MS = 160;

export function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Fades an element in while it moves up into place. */
export function riseIn(element: Element, delay = 0) {
  return element.animate(
    { opacity: [0, 1], translate: ["0 14px", "0 0"] },
    { duration: 380, delay, easing: EASE_OUT, fill: "backwards" },
  );
}

/**
 * Ref for the message a form shows after sending. Long forms put it above the
 * screen, so this scrolls back to it when needed.
 */
export function showResult(message: HTMLElement | null) {
  if (!message) return;
  message.scrollIntoView({ block: "nearest" });
  if (!reducedMotion()) riseIn(message);
}

/** Keeps a closing menu or popup on the page until its exit has played. */
export function usePresence(open: boolean) {
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);
  useEffect(() => {
    if (open || !present) return;
    const timer = window.setTimeout(
      () => setPresent(false),
      reducedMotion() ? 0 : EXIT_MS,
    );
    return () => window.clearTimeout(timer);
  }, [open, present]);
  return open || present;
}

/** Items that join a list later rise in. The first list shows at once. */
export function useNewItemMotion<T extends HTMLElement>() {
  const list = useRef<T>(null);
  const known = useRef<WeakSet<Element> | null>(null);
  useLayoutEffect(() => {
    const items = Array.from(list.current?.children ?? []);
    const before = known.current;
    known.current = new WeakSet(items);
    if (!before || reducedMotion()) return;
    items
      .filter((item) => !before.has(item))
      .forEach((item, index) => riseIn(item, Math.min(index, 6) * 35));
  });
  return list;
}
