"use client";

import { useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { reducedMotion, riseIn } from "./motion";

// The words and cards inside each section move; its background stays still.
// Staff pages have no site header and are left alone.
const BLOCKS =
  "main:has(> .header) section:not(section section, [role=dialog]) > :not([aria-hidden=true], img)";

/**
 * Content rises in when a visitor scrolls to it and when another page opens.
 * The first page is never held back: whatever is on screen shows at once.
 */
export default function PageMotion() {
  const pathname = usePathname();
  const shownPath = useRef(pathname);

  useLayoutEffect(() => {
    const pageChanged = shownPath.current !== pathname;
    shownPath.current = pathname;
    if (reducedMotion()) return;

    const waiting = new Map<Element, Animation>();
    const observer = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        waiting.get(target)?.play();
        waiting.delete(target);
        observer.unobserve(target);
      }
    });

    const start = () => {
      const blocks = Array.from(document.querySelectorAll(BLOCKS), (block) => {
        const { top, bottom } = block.getBoundingClientRect();
        return { block, below: top >= innerHeight, above: bottom <= 0 };
      });
      let onScreen = 0;
      for (const { block, below, above } of blocks) {
        if (below) {
          const animation = riseIn(block);
          animation.pause();
          waiting.set(block, animation);
          observer.observe(block);
        } else if (pageChanged && !above) {
          riseIn(block, Math.min(onScreen++, 4) * 50);
        }
      }
    };
    const showAll = () => {
      waiting.forEach((animation) => animation.finish());
      waiting.clear();
    };

    if (pageChanged) start();
    else window.addEventListener("scroll", start, { once: true });
    window.addEventListener("beforeprint", showAll);
    return () => {
      observer.disconnect();
      waiting.forEach((animation) => animation.cancel());
      window.removeEventListener("scroll", start);
      window.removeEventListener("beforeprint", showAll);
    };
  }, [pathname]);

  return null;
}
