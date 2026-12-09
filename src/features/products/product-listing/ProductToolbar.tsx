"use client";

import styles from "./ProductListing.module.css";
import { sortOptions, type SortValue } from "./product-listing.data";

export default function ProductToolbar({
  filtersId,
  isFiltersOpen,
  onToggleFilters,
  sortValue,
  onSortChange,
  searchQuery,
  onSearchChange,
}: {
  filtersId: string;
  isFiltersOpen: boolean;
  onToggleFilters: () => void;
  sortValue: SortValue;
  onSortChange: (value: SortValue) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}) {
  return (
    <div className={styles.toolbar}>
      <label className={styles.search}>
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="m21 21-4.3-4.3m1.3-5.2a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <input
          aria-label="Search products by name, model or brand"
          type="search"
          placeholder="Search product, model, SKU or brand"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            style={{
              background: "transparent",
              border: "none",
              color: "#8aa0ba",
              cursor: "pointer",
              padding: "0 8px",
              fontSize: "14px",
            }}
            aria-label="Clear filter search"
          >
            ✕
          </button>
        )}
      </label>

      <button
        className={styles.filterToggle}
        type="button"
        aria-expanded={isFiltersOpen}
        aria-controls={filtersId}
        onClick={onToggleFilters}
      >
        Filters
      </button>

      <select
        className={styles.sortTrigger}
        aria-label="Sort products"
        value={sortValue}
        onChange={(event) => onSortChange(event.target.value as SortValue)}
      >
        {sortOptions.map((option) => (
          <option value={option.value} key={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
