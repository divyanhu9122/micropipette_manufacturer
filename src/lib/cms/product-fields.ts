export type ProductFamilyKind = "pipette" | "balance" | "plasticware" | "other";
type CategoryRef = {
  id: string;
  slug?: string;
  name?: string;
  parent_id?: string | null;
};

export function productFamily(
  category: CategoryRef | undefined,
  categories: readonly CategoryRef[] = [],
): ProductFamilyKind {
  const seen = new Set<string>();
  while (category && !seen.has(category.id)) {
    seen.add(category.id);
    const label = `${category.slug || ""} ${category.name || ""}`.toLowerCase();
    if (/plasticware|pipette[ -]tips?|tip[ -](box|rack)/.test(label))
      return "plasticware";
    if (/balance/.test(label)) return "balance";
    if (/pipette/.test(label)) return "pipette";
    const parentId = category.parent_id;
    category = categories.find((item) => item.id === parentId);
  }
  return "other";
}

export const suggestedSpecs = {
  pipette: ["Increment"],
  balance: ["Capacity", "Readability"],
  plasticware: ["Material", "Compatibility", "Capacity", "Pack size"],
  other: [],
} as const;

export function productSlug(title: string) {
  const base = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 160)
    .replace(/^-|-$/g, "");
  return reservedProductSlug(base) ? base + "-model" : base;
}

export function reservedProductSlug(slug: string) {
  return ["micropipettes", "pipette-tips"].includes(slug);
}
