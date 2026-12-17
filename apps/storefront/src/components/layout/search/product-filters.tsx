"use client";

import { filterParsers, type FilterState } from "@/lib/search-params";
import type { FilterAttribute } from "@/lib/facets";
import { Button } from "@shop/ui/components/button";
import { Checkbox } from "@shop/ui/components/checkbox";
import { Input } from "@shop/ui/components/input";
import { Label } from "@shop/ui/components/label";
import { Badge } from "@shop/ui/components/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@shop/ui/components/sheet";
import { SlidersHorizontalIcon, XIcon } from "lucide-react";

export type { FilterAttribute } from "@/lib/facets";
import Link from "next/link";
import { useQueryStates } from "nuqs";

const DEFAULTS: FilterState = {
  q: "",
  sort: "featured",
  page: 1,
  minPrice: null,
  maxPrice: null,
  available: false,
  size: [],
  color: [],
  brand: [],
  attr: [],
};

// shadcn-relevant ordering: surface these first
const PRIORITY = ["size", "color", "brand"];

export default function ProductFilters({
  attributes = [],
  categories,
}: {
  attributes?: FilterAttribute[];
  categories?: { title: string; path: string }[];
}) {
  const [filters, setFilters] = useQueryStates(filterParsers, {
    history: "push",
    shallow: false,
    scroll: false,
    clearOnDefault: true,
  });

  const activeCount =
    filters.size.length +
    filters.color.length +
    filters.brand.length +
    filters.attr.length +
    (filters.minPrice !== null ? 1 : 0) +
    (filters.maxPrice !== null ? 1 : 0) +
    (filters.available ? 1 : 0) +
    (filters.q ? 1 : 0);

  const update = (patch: Partial<FilterState>) =>
    setFilters({ ...patch, page: 1 });

  const clearAll = () => setFilters({ ...DEFAULTS });

  // which facet list maps to which nuqs key
  const facetKey = (name: string): "size" | "color" | "brand" | null => {
    const n = name.toLowerCase();
    if (n === "size") return "size";
    if (n === "color" || n === "colour") return "color";
    if (n === "brand") return "brand";
    return null;
  };

  const sortedAttributes = [...attributes].sort((a, b) => {
    const ai = PRIORITY.indexOf(a.name.toLowerCase());
    const bi = PRIORITY.indexOf(b.name.toLowerCase());
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });

  const toggleAttr = (name: string, value: string, checked: boolean) => {
    const key = facetKey(name);
    if (key) {
      const current = filters[key];
      const next = checked ? [...current, value] : current.filter((v) => v !== value);
      update({ [key]: next } as Partial<FilterState>);
    } else {
      const token = `${name}:${value}`;
      const current = filters.attr;
      const next = checked ? [...current, token] : current.filter((t) => t !== token);
      update({ attr: next });
    }
  };

  const isChecked = (name: string, value: string): boolean => {
    const key = facetKey(name);
    if (key) return filters[key].includes(value);
    return filters.attr.includes(`${name}:${value}`);
  };

  const renderFields = (idSuffix: string) => (
    <div className="flex flex-col gap-6">

      {categories?.length ? (
        <fieldset>
          <legend className="mb-3 text-sm font-medium">Category</legend>
          <ul className="flex flex-col gap-2">
            {categories.map((category) => (
              <li key={category.path}>
                <Link href={category.path} className="text-sm text-muted-foreground hover:text-foreground hover:underline">{category.title}</Link>
              </li>
            ))}
          </ul>
        </fieldset>
      ) : null}

      <fieldset>
        <legend className="mb-3 text-sm font-medium">Price</legend>
        <div className="flex items-center gap-2">
          <Label htmlFor={`minPrice${idSuffix}`} className="sr-only">Minimum price</Label>
          <Input
            id={`minPrice${idSuffix}`}
            type="number"
            min={0}
            inputMode="decimal"
            placeholder="Min"
            defaultValue={filters.minPrice ?? ""}
            key={`min-${filters.minPrice}${idSuffix}`}
            onBlur={(e) => update({ minPrice: e.target.value === "" ? null : Number(e.target.value) })}
          />
          <span className="text-muted-foreground">–</span>
          <Label htmlFor={`maxPrice${idSuffix}`} className="sr-only">Maximum price</Label>
          <Input
            id={`maxPrice${idSuffix}`}
            type="number"
            min={0}
            inputMode="decimal"
            placeholder="Max"
            defaultValue={filters.maxPrice ?? ""}
            key={`max-${filters.maxPrice}${idSuffix}`}
            onBlur={(e) => update({ maxPrice: e.target.value === "" ? null : Number(e.target.value) })}
          />
        </div>
      </fieldset>

      <fieldset className="flex items-center gap-2">
        <Checkbox
          id={`available${idSuffix}`}
          checked={filters.available}
          onCheckedChange={(c) => update({ available: c === true })}
        />
        <Label htmlFor={`available${idSuffix}`} className="text-sm font-medium">In stock only</Label>
      </fieldset>

      {sortedAttributes.map((attribute) => (
        <fieldset key={attribute.name}>
          <legend className="mb-3 text-sm font-medium">{attribute.name}</legend>
          <ul className="flex flex-col gap-2">
            {attribute.values.map((value) => {
              const id = `attr-${attribute.name}-${value}${idSuffix}`;
              return (
                <li key={value} className="flex items-center gap-2">
                  <Checkbox id={id} checked={isChecked(attribute.name, value)} onCheckedChange={(c) => toggleAttr(attribute.name, value, c === true)} />
                  <Label htmlFor={id} className="text-sm">{value}</Label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      ))}
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm font-medium">
          Filters
          {activeCount ? <Badge variant="secondary">{activeCount}</Badge> : null}
        </span>
        {activeCount ? (
          <Button variant="ghost" size="sm" onClick={clearAll}>
            <XIcon className="h-4 w-4" /> Clear all
          </Button>
        ) : null}
      </div>

      {activeCount ? (
        <div className="flex flex-wrap gap-2" aria-label="Active filters">
          {filters.size.map((v) => <Badge key={`s-${v}`} variant="outline">Size: {v}</Badge>)}
          {filters.color.map((v) => <Badge key={`c-${v}`} variant="outline">Color: {v}</Badge>)}
          {filters.brand.map((v) => <Badge key={`b-${v}`} variant="outline">Brand: {v}</Badge>)}
        </div>
      ) : null}

      <div className="hidden md:block">{renderFields("")}</div>

      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" className="md:hidden">
            <SlidersHorizontalIcon className="h-4 w-4" /> Filters{activeCount ? ` (${activeCount})` : ""}
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="overflow-y-auto">
          <SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader>
          <div className="px-4 pb-4">{renderFields("-sheet")}</div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
