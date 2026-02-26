import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetProductById } from '@/hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Minus, Plus, ShoppingCart, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { useCartStore } from '@/lib/cartStore';
import { toast } from 'sonner';
import { ProductCategory } from '@/backend';

const categoryLabels: Record<ProductCategory, string> = {
  [ProductCategory.buildingMaterials]: 'Building Materials',
  [ProductCategory.tools]: 'Tools',
  [ProductCategory.hardware]: 'Hardware',
  [ProductCategory.safetyEquipment]: 'Safety Equipment',
  [ProductCategory.electricalSupplies]: 'Electrical Supplies',
  [ProductCategory.plumbingSupplies]: 'Plumbing Supplies',
};

export default function ProductDetailPage() {
  const { productId } = useParams({ from: '/products/$productId' });
  const navigate = useNavigate();
  const { data: product, isLoading } = useGetProductById(BigInt(productId));
  const [quantity, setQuantity] = useState(1);
  const addToCart = useCartStore((state) => state.addItem);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product.id, BigInt(quantity));
    toast.success(`Added ${quantity} ${product.name} to cart`);
  };

  if (isLoading) {
    return (
      <div className="container py-8">
        <Card className="h-96 animate-pulse bg-muted" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container py-8">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Product not found</p>
            <Button className="mt-4" onClick={() => navigate({ to: '/products' })}>
              Back to Products
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const imageUrl = product.image?.getDirectURL() || '/assets/generated/hammer.dim_400x400.png';

  return (
    <div className="container py-8">
      <Button
        variant="ghost"
        className="mb-6"
        onClick={() => navigate({ to: '/products' })}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Products
      </Button>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <img
              src={imageUrl}
              alt={product.name}
              className="h-full w-full rounded-lg object-cover"
            />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <div>
            <Badge className="mb-2">{categoryLabels[product.category]}</Badge>
            <h1 className="text-3xl font-bold tracking-tight">{product.name}</h1>
            <p className="mt-4 text-2xl font-bold text-primary">
              ${(Number(product.price) / 100).toFixed(2)}
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-lg font-semibold">Description</h2>
            <p className="text-muted-foreground">{product.description}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Stock: {Number(product.stockQuantity)} available
            </p>
          </div>

          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium">Quantity:</span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-12 text-center font-medium">{quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setQuantity(Math.min(Number(product.stockQuantity), quantity + 1))}
                      disabled={quantity >= Number(product.stockQuantity)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleAddToCart}
                  disabled={product.stockQuantity === BigInt(0)}
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  Add to Cart
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
