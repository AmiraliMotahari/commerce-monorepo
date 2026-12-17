import type { ProductFilters } from "@/lib/store";
import type { FilterState } from "@/lib/search-params";

export function toStoreFilters(state: FilterState): ProductFilters {
  const attrs: Record<string, string[]> = {};

  const add = (key: string, values: string[]) => {
    if (values.length) attrs[key] = values;
  };

  add("Size", state.size);
  add("Color", state.color);
  add("Brand", state.brand);

  // generic facets name=value
  for (const token of state.attr) {
    const separator = token.indexOf(":");
    if (separator > 0) {
      const key = token.slice(0, separator);
      const value = token.slice(separator + 1);
      (attrs[key] ??= []).push(value);
    }
  }

  return {
    ...(state.minPrice !== null ? { minPrice: state.minPrice } : {}),
    ...(state.maxPrice !== null ? { maxPrice: state.maxPrice } : {}),
    ...(state.available ? { availableOnly: true } : {}),
    ...(Object.keys(attrs).length ? { attrs } : {}),
  };
}

export type FilterAttribute = { name: string; values: string[] };

export function collectAttributes(
  products: import("@/lib/store/types").Product[],
): FilterAttribute[] {
  const map = new Map<string, Set<string>>();

  for (const product of products) {
    for (const option of product.options) {
      const values = map.get(option.name) ?? new Set<string>();
      option.values.forEach((value) => values.add(value));
      map.set(option.name, values);
    }
    if (product.brand) {
      const brands = map.get("Brand") ?? new Set<string>();
      brands.add(product.brand);
      map.set("Brand", brands);
    }
  }

  return [...map.entries()].map(([name, values]) => ({ name, values: [...values] }));
}
