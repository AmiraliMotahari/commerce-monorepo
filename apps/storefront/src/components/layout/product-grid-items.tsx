import Grid from "@/components/grid";
import { ProductCard } from "@/components/product-card";
import { Product } from "@/lib/store/types";

export default function ProductGridItems({
  products,
}: {
  products: Product[];
}) {
  return (
    <>
      {products.map((product) => (
        <Grid.Item key={product.handle} className="aspect-auto animate-fadeIn">
          <ProductCard product={product} />
        </Grid.Item>
      ))}
    </>
  );
}
