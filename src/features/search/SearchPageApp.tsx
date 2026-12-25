"use client";

import { Suspense, useMemo, useState, type FormEvent } from "react";
import { useSearchResults } from "./use-search-results";
import Link from "next/link";
import { useNewItemMotion } from "@/components/motion/motion";
import { useSiteNavigation } from "@/features/site/SiteSettings";
import { useRouter, useSearchParams } from "next/navigation";
import styles from "./SearchPage.module.css";
import { type SearchItem, type SearchContentType } from "./search.data";

const TABS: Array<{ label: string; value: "All" | SearchContentType }> = [
  { label: "All", value: "All" },
  { label: "Products", value: "Product" },
  { label: "Micropipette Series", value: "Micropipette Series" },
  { label: "Categories", value: "Category" },
  { label: "Brands", value: "Brand" },
  { label: "Articles", value: "Article" },
  { label: "Information Pages", value: "Page" },
];

function SearchPageContent() {
  const navigation = useSiteNavigation();
  const SUGGESTIONS = [
    { label: "All products", href: "/products" },
    { label: "Technical resources", href: "/resources" },
    ...navigation.brands
      .slice(0, 6)
      .map((brand) => ({ label: brand.name, href: `/brands/${brand.slug}` })),
  ];
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [inputVal, setInputVal] = useState(initialQuery);
  const [previousQuery, setPreviousQuery] = useState(initialQuery);
  if (previousQuery !== initialQuery) {
    setPreviousQuery(initialQuery);
    setInputVal(initialQuery);
  }
  const [activeTab, setActiveTab] = useState<"All" | SearchContentType>("All");
  const grid = useNewItemMotion<HTMLDivElement>();

  const {
    items: allMatching,
    loading,
    error: searchError,
  } = useSearchResults(initialQuery);

  const filteredResults = useMemo(() => {
    if (activeTab === "All") return allMatching;
    return allMatching.filter((item) => item.type === activeTab);
  }, [allMatching, activeTab]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = inputVal.trim();
    if (q) {
      router.push(`/search?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/search");
    }
  };

  const handleClear = () => {
    setInputVal("");
    router.push("/search");
  };

  return (
    <div className={styles.page}>
      {searchError && (
        <p role="alert" className="wrap">
          {searchError}
        </p>
      )}
      {/* Hero Header */}
      <section className={styles.hero}>
        <div className={styles.wrap}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className={styles.breadcrumbSep}>›</span>
            <span>Search</span>
          </nav>
          <h1 className={styles.heroTitle}>
            {initialQuery.trim()
              ? `Search Results for "${initialQuery.trim()}"`
              : "Search the Scientific Product Catalog"}
          </h1>
          <p className={styles.heroSubtitle}>
            {initialQuery.trim()
              ? loading
                ? "Searching the catalogue…"
                : searchError
                  ? "Search could not load."
                  : `Found ${allMatching.length} matching ${allMatching.length === 1 ? "entry" : "entries"} across products, series, categories, and brands.`
              : "Search public products, series, categories, brands, specifications, and technical pages."}
          </p>
        </div>
      </section>

      {/* Main Search Results Section */}
      <section className={styles.section}>
        <div className={styles.wrap}>
          {/* Query Bar */}
          <div className={styles.searchToolbar}>
            <form
              onSubmit={handleSearchSubmit}
              className={styles.searchBarLarge}
              role="search"
            >
              <input
                type="search"
                className={styles.largeInput}
                placeholder="Search products, micropipette series, categories, brands..."
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                aria-label="Search catalog"
              />
              {inputVal && (
                <button
                  type="button"
                  onClick={handleClear}
                  className={styles.largeClearBtn}
                  aria-label="Clear query"
                  title="Clear query"
                >
                  ✕
                </button>
              )}
              <button type="submit" className={styles.largeSubmitBtn}>
                <span>Search</span>
                <span aria-hidden="true">→</span>
              </button>
            </form>
          </div>

          {/* Results Filter Tabs */}
          {allMatching.length > 0 && (
            <div
              className={styles.tabs}
              role="tablist"
              aria-label="Filter results by content type"
            >
              {TABS.map((tab) => {
                const count =
                  tab.value === "All"
                    ? allMatching.length
                    : allMatching.filter((item) => item.type === tab.value)
                        .length;
                if (count === 0 && tab.value !== "All") return null;

                const isActive = activeTab === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`${styles.tab} ${isActive ? styles.tabActive : ""}`}
                    onClick={() => setActiveTab(tab.value)}
                  >
                    {tab.label} ({count})
                  </button>
                );
              })}
            </div>
          )}

          {/* Body Content */}
          {initialQuery.trim() === "" ? (
            /* Empty Query State */
            <div className={styles.emptyBox}>
              <h2 className={styles.emptyTitle}>Enter a Search Query</h2>
              <p className={styles.emptyText}>
                Type a product model, series name (e.g. Science Plus, FAC Plus),
                brand (LABXE, SSCIENCES, dr.pipette, sscientific), or category
                (Lab Plasticware, Balances) to find instant matches.
              </p>
              <div className={styles.suggestionPills}>
                {SUGGESTIONS.map((sug) => (
                  <Link
                    key={sug.label}
                    href={sug.href}
                    className={styles.suggestionPill}
                  >
                    {sug.label}
                  </Link>
                ))}
              </div>
            </div>
          ) : loading ? (
            <p role="status">Searching the catalogue…</p>
          ) : searchError ? (
            <p>Check your connection and try searching again shortly.</p>
          ) : filteredResults.length === 0 ? (
            /* No Results State */
            <div className={styles.emptyBox}>
              <h2 className={styles.emptyTitle}>No Results Found</h2>
              <p className={styles.emptyText}>
                We couldn&rsquo;t find any matches for &ldquo;
                {initialQuery.trim()}&rdquo;
                {activeTab !== "All" ? ` under the ${activeTab} filter` : ""}.
                Try adjusting your keywords, clearing filters, or exploring
                popular categories below.
              </p>
              <div className={styles.suggestionPills}>
                {SUGGESTIONS.map((sug) => (
                  <Link
                    key={sug.label}
                    href={sug.href}
                    className={styles.suggestionPill}
                  >
                    {sug.label}
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            /* Active Results Grid */
            <div className={styles.resultsGrid} ref={grid}>
              {filteredResults.map((item: SearchItem) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`card-surface ${styles.card}`}
                >
                  <div className={styles.cardTop}>
                    <span className={styles.cardTypeBadge}>{item.type}</span>
                    {item.isComingSoon && (
                      <span className={styles.comingSoonBadge}>
                        Coming Soon
                      </span>
                    )}
                  </div>
                  <h2 className={styles.cardTitle}>{item.title}</h2>
                  <p className={styles.cardDesc}>{item.description}</p>
                  <div className={styles.cardLinkRow}>
                    <span>View Destination</span>
                    <span style={{ marginLeft: 6 }}>→</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function SearchPageWrapper() {
  const searchParams = useSearchParams();
  return <SearchPageContent key={searchParams.toString()} />;
}

export default function SearchPageApp() {
  return (
    <Suspense
      fallback={
        <div style={{ padding: "60px 20px", textAlign: "center" }}>
          Loading search...
        </div>
      }
    >
      <SearchPageWrapper />
    </Suspense>
  );
}
