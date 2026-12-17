import {
  createLoader,
  parseAsArrayOf,
  parseAsBoolean,
  parseAsFloat,
  parseAsInteger,
  parseAsString,
} from "nuqs/server";

export const filterParsers = {
  q: parseAsString.withDefault(""),
  sort: parseAsString.withDefault("featured"),
  page: parseAsInteger.withDefault(1),
  minPrice: parseAsFloat,
  maxPrice: parseAsFloat,
  available: parseAsBoolean.withDefault(false),
  size: parseAsArrayOf(parseAsString).withDefault([]),
  color: parseAsArrayOf(parseAsString).withDefault([]),
  brand: parseAsArrayOf(parseAsString).withDefault([]),
  attr: parseAsArrayOf(parseAsString).withDefault([]),
};

export type FilterState = {
  q: string;
  sort: string;
  page: number;
  minPrice: number | null;
  maxPrice: number | null;
  available: boolean;
  size: string[];
  color: string[];
  brand: string[];
  attr: string[];
};

export const loadSearchParams = createLoader(filterParsers);
