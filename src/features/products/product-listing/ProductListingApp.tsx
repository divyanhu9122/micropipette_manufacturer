"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import styles from "./ProductListing.module.css";
import ProductToolbar from "./ProductToolbar";
import ProductFilters from "./ProductFilters";
import ProductGrid from "./ProductGrid";
import ProductPagination from "./ProductPagination";
import type { ProductListItem, SortValue } from "./product-listing.data";

const perPage = 6;
const filterKeys = [
  "q",
  "search",
  "category",
  "brand",
  "channel",
  "volume",
  "sort",
  "page",
];
function subscribe(change: () => void) {
  window.addEventListener("popstate", change);
  window.addEventListener("catalogue-change", change);
  return () => {
    window.removeEventListener("popstate", change);
    window.removeEventListener("catalogue-change", change);
  };
}
const browserQuery = () => window.location.search.slice(1);

export default function ProductListingApp({
  products,
  initialQuery = "",
}: {
  products: readonly ProductListItem[];
  initialQuery?: string;
}) {
  const search = useSyncExternalStore(
    subscribe,
    browserQuery,
    () => initialQuery,
  );
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 861px)");
    const close = () => {
      if (desktop.matches) setFiltersOpen(false);
    };
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);
  const facets = useMemo(() => {
    const families: Record<string, number> = Object.create(null);
    const brands: Record<string, number> = Object.create(null);
    const volumes = new Set<string>();
    for (const p of products) {
      families[p.family] = (families[p.family] || 0) + 1;
      if (p.brandLabel) brands[p.brandLabel] = (brands[p.brandLabel] || 0) + 1;
      if (p.volumeRange && p.volumeRange !== "Not specified")
        volumes.add(p.volumeRange);
    }
    return { families, brands, volumes: [...volumes] };
  }, [products]);
  const families = params.getAll("category"),
    brands = params.getAll("brand"),
    channels = params.getAll("channel"),
    volumes = params.getAll("volume");
  const query = params.get("q") || params.get("search") || "";
  const sort = params.get("sort");
  const sortValue: SortValue =
    sort === "az" || sort === "za" ? sort : "featured";
  const filtered = useMemo(() => {
    const queryText = query.trim().toLowerCase();
    const includes = (key: string, value: string | undefined) =>
      !params.has(key) || params.getAll(key).includes(value || "");
    const items = products.filter(
      (p) =>
        includes("category", p.family) &&
        includes("brand", p.brandLabel) &&
        includes("channel", p.channelType) &&
        includes("volume", p.volumeRange) &&
        (!queryText ||
          [
            p.title,
            p.modelNumber,
            p.description,
            p.brandLabel,
            p.family,
            ...p.specs,
          ].some((v) => v?.toLowerCase().includes(queryText))),
    );
    if (sortValue !== "featured")
      items.sort((a, b) =>
        sortValue === "az"
          ? a.title.localeCompare(b.title)
          : b.title.localeCompare(a.title),
      );
    return items;
  }, [params, products, query, sortValue]);
  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  const requested = Number(params.get("page"));
  const page = Math.min(
    pages,
    Math.max(1, Number.isSafeInteger(requested) ? requested : 1),
  );
  function update(
    change: (next: URLSearchParams) => void,
    mode: "filter" | "page" | "search" = "filter",
  ) {
    const url = new URL(window.location.href);
    if (mode !== "page") url.searchParams.delete("page");
    change(url.searchParams);
    if (url.href === window.location.href) return;
    if (mode === "search") window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
    window.dispatchEvent(new Event("catalogue-change"));
    if (mode === "page")
      requestAnimationFrame(() => {
        heading.current?.focus({ preventScroll: true });
        heading.current?.scrollIntoView({ block: "start" });
      });
  }
  const toggle = (key: string, value: string) =>
    update((next) => {
      if (next.getAll(key).includes(value)) next.delete(key, value);
      else next.append(key, value);
    });
  const clear = () =>
    update((next) => filterKeys.forEach((key) => next.delete(key)));
  const count =
    families.length +
    brands.length +
    channels.length +
    volumes.length +
    Number(Boolean(query));
  return (
    <>
      <ProductToolbar
        filtersId="productFilters"
        isFiltersOpen={filtersOpen}
        onToggleFilters={() => setFiltersOpen(!filtersOpen)}
        sortValue={sortValue}
        onSortChange={(v) =>
          update((next) =>
            v === "featured" ? next.delete("sort") : next.set("sort", v),
          )
        }
        searchQuery={query}
        onSearchChange={(v) =>
          update((next) => {
            next.delete("search");
            if (v) next.set("q", v);
            else next.delete("q");
          }, "search")
        }
      />
      <div className={styles.layout}>
        <ProductFilters
          id="productFilters"
          isOpen={filtersOpen}
          selectedFamilies={families}
          selectedBrands={brands}
          selectedChannels={channels}
          selectedVolumeRanges={volumes}
          onToggleFamily={(v) => toggle("category", v)}
          onToggleBrand={(v) => toggle("brand", v)}
          onToggleChannel={(v) => toggle("channel", v)}
          onToggleVolumeRange={(v) => toggle("volume", v)}
          onClearAll={clear}
          activeFilterCount={count}
          familyCounts={facets.families}
          brandCounts={facets.brands}
          volumeOptions={facets.volumes}
          hasChannels={products.some((p) => p.channelType)}
        />
        <section className={styles.resultsBlock} aria-labelledby="resultTitle">
          <div className={styles.resultsHead}>
            <h2 ref={heading} id="resultTitle" tabIndex={-1}>
              Available Products
            </h2>
            <span aria-live="polite">
              {filtered.length} {filtered.length === 1 ? "product" : "products"}
            </span>
            {count > 0 && (
              <button
                type="button"
                className="btn secondary small"
                onClick={clear}
              >
                Clear filters ({count})
              </button>
            )}
          </div>
          {filtered.length ? (
            <>
              <ProductGrid
                products={filtered.slice((page - 1) * perPage, page * perPage)}
              />
              {pages > 1 && (
                <ProductPagination
                  currentPage={page}
                  totalPages={pages}
                  onPageChange={(n) =>
                    update((next) => next.set("page", String(n)), "page")
                  }
                />
              )}
            </>
          ) : (
            <div className={styles.emptyResults}>
              <h3>
                {products.length
                  ? "No products match your filters"
                  : "Tell us what you need"}
              </h3>
              <p>
                {products.length
                  ? "Try another search or clear the filters."
                  : "Our catalogue is being updated. Send your product requirements, volume range and quantity for assistance."}
              </p>
              <Link href="/request-quote" className="btn primary">
                Request product information
              </Link>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
