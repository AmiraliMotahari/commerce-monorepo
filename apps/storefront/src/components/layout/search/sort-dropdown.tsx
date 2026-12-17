"use client";

import { sorting } from "@/lib/constants";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@shop/ui/components/select";
import { useQueryStates } from "nuqs";
import { filterParsers } from "@/lib/search-params";

const FEATURED = "featured";

export default function SortDropdown() {
  const [filters, setFilters] = useQueryStates(filterParsers, {
    history: "push",
    shallow: false,
    scroll: false,
    clearOnDefault: true,
  });

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="sort" className="text-sm text-muted-foreground">Sort by</label>
      <Select
        value={filters.sort || FEATURED}
        onValueChange={(value) => setFilters({ sort: value === FEATURED ? FEATURED : value, page: 1 })}
      >
        <SelectTrigger id="sort" className="w-48" aria-label="Sort by">
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {sorting.map((item) => (
              <SelectItem key={item.title} value={item.slug ?? FEATURED}>
                {item.title}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
