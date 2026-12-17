import type {
  Collection,
  Image,
  Menu,
  Page,
  Product,
  ProductVariant,
} from "./types";

const CURRENCY = "USD";

const image = (url: string, altText: string): Image => ({
  url,
  altText,
  width: 800,
  height: 800,
});

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=800&h=800&fit=crop&auto=format&q=80`;

const variant = (
  id: string,
  title: string,
  amount: string,
  selectedOptions: { name: string; value: string }[] = [],
  originalPrice?: string,
): ProductVariant => ({
  id,
  title,
  availableForSale: true,
  selectedOptions,
  price: { amount, currencyCode: CURRENCY },
  ...(originalPrice
    ? { originalPrice: { amount: originalPrice, currencyCode: CURRENCY } }
    : {}),
});

type ProductInput = {
  handle: string;
  title: string;
  description: string;
  imageUrl: string;
  tags: string[];
  brand?: string;
  options?: Product["options"];
  variants: ProductVariant[];
  images?: string[];
};

const createProduct = (input: ProductInput): Product => {
  const { handle, title, description, imageUrl, tags, options, variants, brand, images } =
    input;
  const featuredImage = image(imageUrl, title);
  const prices = variants.map((item) => Number(item.price.amount));

  return {
    id: `gid://placeholder/Product/${handle}`,
    handle,
    availableForSale: variants.some((item) => item.availableForSale),
    title,
    brand,
    description,
    descriptionHtml: `<p>${description}</p>`,
    options: options ?? [],
    priceRange: {
      minVariantPrice: {
        amount: Math.min(...prices).toFixed(2),
        currencyCode: CURRENCY,
      },
      maxVariantPrice: {
        amount: Math.max(...prices).toFixed(2),
        currencyCode: CURRENCY,
      },
    },
    variants,
    featuredImage,
    images: [featuredImage, ...(images ?? []).map((url) => image(url, title))],
    seo: { title, description },
    tags,
    updatedAt: new Date().toISOString(),
  };
};

export const products: Product[] = [
  createProduct({
    handle: "everyday-tee",
    title: "Everyday Tee",
    brand: "Acme Apparel",
    description: "A soft, breathable cotton tee for everyday wear.",
    imageUrl: photo("1521572163474-6864f9cf17ab"),
    tags: ["apparel", "featured", "carousel"],
    options: [{ id: "option-size", name: "Size", values: ["S", "M", "L"] }],
    variants: [
      variant("everyday-tee-s", "S", "24.00", [{ name: "Size", value: "S" }]),
      variant("everyday-tee-m", "M", "24.00", [{ name: "Size", value: "M" }]),
      variant("everyday-tee-l", "L", "26.00", [{ name: "Size", value: "L" }]),
    ],
  }),
  createProduct({
    handle: "canvas-tote",
    title: "Canvas Tote",
    brand: "Acme Goods",
    description: "A sturdy canvas tote with room for all your essentials.",
    imageUrl: photo("1591561954557-26941169b49e"),
    tags: ["accessories", "featured", "carousel"],
    options: [{ id: "option-color", name: "Color", values: ["Natural", "Black"] }],
    variants: [
      variant("canvas-tote-natural", "Natural", "32.00", [{ name: "Color", value: "Natural" }]),
      variant("canvas-tote-black", "Black", "32.00", [{ name: "Color", value: "Black" }]),
    ],
  }),
  createProduct({
    handle: "ceramic-mug",
    title: "Ceramic Mug",
    brand: "Acme Goods",
    description: "A hand-glazed ceramic mug that keeps your coffee warm.",
    imageUrl: photo("1514228742587-6b1558fcca3d"),
    tags: ["home", "featured", "carousel"],
    variants: [variant("ceramic-mug-default", "Default Title", "18.00")],
  }),
  createProduct({
    handle: "linen-throw",
    title: "Linen Throw",
    brand: "Acme Home",
    description: "A lightweight linen throw for cool evenings on the sofa.",
    imageUrl: photo("1584100936595-c0654b55a2e2"),
    tags: ["home", "carousel", "sale"],
    variants: [
      variant("linen-throw-default", "Default Title", "64.00", [], "89.00"),
    ],
  }),
  createProduct({
    handle: "wireless-headphones",
    title: "Wireless Headphones",
    brand: "Acme Audio",
    description: "Over-ear wireless headphones with rich, balanced sound.",
    imageUrl: photo("1505740420928-5e560c06d30e"),
    tags: ["accessories", "carousel"],
    variants: [
      variant("wireless-headphones-default", "Default Title", "149.00"),
    ],
  }),
  createProduct({
    handle: "denim-jacket",
    title: "Denim Jacket",
    description: "A timeless denim jacket with a relaxed, modern fit.",
    imageUrl: photo("1543076447-215ad9ba6923"),
    tags: ["apparel", "carousel"],
    variants: [variant("denim-jacket-default", "Default Title", "89.00")],
  }),
  createProduct({
    handle: "trail-sneakers",
    title: "Trail Sneakers",
    description: "Lightweight sneakers built for city streets and dirt trails.",
    imageUrl: photo("1542291026-7eec264c27ff"),
    tags: ["apparel"],
    variants: [variant("trail-sneakers-default", "Default Title", "110.00")],
  }),
  createProduct({
    handle: "desk-lamp",
    title: "Desk Lamp",
    description: "A minimal desk lamp with a warm, adjustable glow.",
    imageUrl: photo("1507473885765-e6ed057f782c"),
    tags: ["home"],
    variants: [variant("desk-lamp-default", "Default Title", "72.00")],
  }),
  createProduct({
    handle: "cotton-hoodie",
    title: "Cotton Hoodie",
    brand: "Acme Apparel",
    description: "A soft mid-weight cotton hoodie. Available in sizes and colors.",
    imageUrl: photo("1556821840-3a63f95609a7"),
    tags: ["apparel", "featured"],
    images: [
      photo("1578587018452-892bacefd3f2"),
      photo("1521292270461-c6c15cf0b637"),
      photo("1620799140408-3c9167b282c8"),
    ],
    options: [
      { id: "option-size", name: "Size", values: ["S", "M", "L"] },
      { id: "option-color", name: "Color", values: ["Black", "Heather Gray", "Navy"] },
    ],
    variants: [
      // sample subset; not every size×color combination is stocked
      variant("cotton-hoodie-s-black", "S / Black", "49.00", [{ name: "Size", value: "S" }, { name: "Color", value: "Black" }]),
      variant("cotton-hoodie-m-black", "M / Black", "49.00", [{ name: "Size", value: "M" }, { name: "Color", value: "Black" }]),
      variant("cotton-hoodie-l-black", "L / Black", "51.00", [{ name: "Size", value: "L" }, { name: "Color", value: "Black" }]),
      variant("cotton-hoodie-s-gray", "S / Heather Gray", "49.00", [{ name: "Size", value: "S" }, { name: "Color", value: "Heather Gray" }]),
      variant("cotton-hoodie-m-gray", "M / Heather Gray", "49.00", [{ name: "Size", value: "M" }, { name: "Color", value: "Heather Gray" }]),
      variant("cotton-hoodie-m-navy", "M / Navy", "49.00", [{ name: "Size", value: "M" }, { name: "Color", value: "Navy" }]),
    ],
  }),
];

const collection = (handle: string, title: string, description: string): Collection => ({
  handle,
  title,
  description,
  seo: { title, description },
  path: `/search/${handle}`,
  updatedAt: new Date().toISOString(),
});

export const collections: Collection[] = [
  collection("apparel", "Apparel", "Everyday clothing for everyone."),
  collection("accessories", "Accessories", "Bags, audio, and more."),
  collection("home", "Home", "Objects to make your space feel like home."),
];

export const allCollection: Collection = {
  handle: "",
  title: "All",
  description: "All products",
  seo: { title: "All", description: "All products" },
  path: "/search",
  updatedAt: new Date().toISOString(),
};

export const menus: Record<string, Menu[]> = {
  "next-js-frontend-header-menu": [
    { title: "Shop", path: "/search" },
    { title: "Apparel", path: "/search/apparel" },
    { title: "Accessories", path: "/search/accessories" },
    { title: "About", path: "/about" },
  ],
};

const page = (handle: string, title: string, body: string): Page => ({
  id: `gid://placeholder/Page/${handle}`,
  title,
  handle,
  body,
  bodySummary: body.replace(/<[^>]*>/g, "").slice(0, 140),
  seo: { title, description: body.replace(/<[^>]*>/g, "").slice(0, 140) },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

export const pages: Page[] = [
  page(
    "about",
    "About",
    "<p>This is a placeholder storefront running on dummy data. No Shopify store is connected.</p>",
  ),
  page(
    "terms",
    "Terms of Service",
    "<p>These are placeholder terms. Replace them with your own once the store goes live.</p>",
  ),
  page(
    "privacy",
    "Privacy Policy",
    "<p>This is a placeholder privacy policy. Replace it with your own once the store goes live.</p>",
  ),
];
