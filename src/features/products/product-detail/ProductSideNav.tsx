"use client";
import { useEffect, useState } from "react";
import styles from "./ProductDetail.module.css";

export default function ProductSideNav({
  items,
}: {
  items: { id: string; label: string }[];
}) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const nodes = items.flatMap((item) => {
      const node = document.getElementById(item.id);
      return node ? [node] : [];
    });
    if (!nodes.length || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          )[0];
        if (current) setActive(current.target.id);
      },
      { rootMargin: "-16% 0px -48% 0px" },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [items]);
  return (
    <nav className={styles.pdSideNav} aria-label="Product sections">
      {items.map((item) => (
        <a
          key={item.id}
          href={"#" + item.id}
          aria-current={active === item.id ? "location" : undefined}
          onClick={() => setActive(item.id)}
          className={
            active === item.id
              ? styles.navLink + " " + styles.navLinkActive
              : styles.navLink
          }
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}
