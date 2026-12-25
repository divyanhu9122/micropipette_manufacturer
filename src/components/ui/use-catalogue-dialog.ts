"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";

export function catalogueHref(id?: string) {
  return id ? `#document-${encodeURIComponent(id)}` : "#catalogue";
}

function currentHash() {
  return window.location.hash;
}

function initialHash() {
  return "";
}

// Native fragment links work with the keyboard, Back, and "Open in new tab".
// Only resolve identifiers against the published documents supplied by the page.
export function useCatalogueDialog<T extends { id: string }>(
  items: readonly T[],
) {
  const openedHere = useRef(false);
  const subscribe = useCallback((notify: () => void) => {
    const changed = () => {
      openedHere.current = true;
      notify();
    };
    window.addEventListener("hashchange", changed);
    return () => window.removeEventListener("hashchange", changed);
  }, []);

  const hash = useSyncExternalStore(subscribe, currentHash, initialHash);
  const resource = hash
    ? items.find((item) => catalogueHref(item.id) === hash)
    : undefined;
  const isOpen = Boolean(resource) || hash === catalogueHref();

  // The popup still names its document while it closes.
  const [shown, setShown] = useState(resource);
  if (isOpen && shown?.id !== resource?.id) setShown(resource);

  function close() {
    if (openedHere.current) {
      window.history.back();
      return;
    }
    // A bookmarked dialog must close in place, even when the previous page
    // belongs to a different site.
    window.history.replaceState(
      window.history.state,
      "",
      window.location.pathname + window.location.search,
    );
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }

  return {
    resource: isOpen ? resource : shown,
    isOpen,
    close,
  };
}
