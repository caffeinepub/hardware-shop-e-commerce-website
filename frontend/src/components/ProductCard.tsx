import { useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart } from 'lucide-react';
import { Product, ProductCategory } from '@/backend';
import { useCartStore } from '@/lib/cartStore';
import { toast } from 'sonner';

const categoryLabels: Record<ProductCategory, string> = {
  [ProductCategory.buildingMaterials]: 'Building Materials',
  [ProductCategory.tools]: 'Tools',
  [ProductCategory.hardware]: 'Hardware',
  [ProductCategory.safetyEquipment]: 'Safety Equipment',
  [ProductCategory.electricalSupplies]: 'Electrical Supplies',
  [ProductCategory.plumbingSupplies]: 'Plumbing Supplies',
};

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const navigate = useNavigate();
  const addToCart = useCartStore((state) => state.addItem);

  const imageUrl = product.image?.getDirectURL() || '/assets/generated/hammer.dim_400x400.png';

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product.id, BigInt(1));
    toast.success(`Added ${product.name} to cart`);
  };

  return (
    <Card
      className="group cursor-pointer transition-shadow hover:shadow-lg"
      onClick={() => navigate({ to: '/products/$productId', params: { productId: String(product.id) } })}
    >
      <CardHeader className="p-0">
        <div className="aspect-square overflow-hidden rounded-t-lg">
          <img
            src={imageUrl}
            alt={product.name}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <Badge variant="secondary" className="mb-2">
          {categoryLabels[product.category]}
        </Badge>
        <CardTitle className="line-clamp-1 text-lg">{product.name}</CardTitle>
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{product.description}</p>
        <p className="mt-3 text-xl font-bold text-primary">
          ${(Number(product.price) / 100).toFixed(2)}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {Number(product.stockQuantity) > 0 ? `${Number(product.stockQuantity)} in stock` : 'Out of stock'}
        </p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button
          className="w-full"
          onClick={handleAddToCart}
          disabled={product.stockQuantity === BigInt(0)}
        >
          <ShoppingCart className="mr-2 h-4 w-4" />
          Add to Cart
        </Button>
      </CardFooter>
    </Card>
  );
}
