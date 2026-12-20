export type CatalogueQuery = Record<string, string | string[] | undefined>;
export function catalogueQueryString(input: CatalogueQuery) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(input)) {
    for (const item of Array.isArray(value) ? value : value ? [value] : [])
      params.append(key, item);
  }
  return params.toString();
}
