import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Wrench, Package, Shield, Zap } from 'lucide-react';
import { useGetAllProducts } from '@/hooks/useQueries';
import ProductCard from '@/components/ProductCard';

export default function HomePage() {
  const navigate = useNavigate();
  const { data: products = [], isLoading } = useGetAllProducts();

  const featuredProducts = products.slice(0, 4);

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-background to-secondary/10">
        <div className="container py-20 md:py-32">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
            <div className="flex flex-col justify-center space-y-6">
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
                Your One-Stop Hardware Shop
              </h1>
              <p className="text-lg text-muted-foreground md:text-xl">
                Quality tools and building materials for professionals and DIY enthusiasts. 
                Everything you need to build, repair, and create.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" onClick={() => navigate({ to: '/products' })}>
                  Shop Now
                </Button>
                <Button size="lg" variant="outline" onClick={() => navigate({ to: '/products' })}>
                  Browse Categories
                </Button>
              </div>
            </div>
            <div className="relative hidden lg:block">
              <img
                src="/assets/generated/shop-exterior.dim_800x600.png"
                alt="Hardware Shop"
                className="rounded-lg shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-y bg-muted/50 py-16">
        <div className="container">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader>
                <Package className="h-10 w-10 text-primary" />
                <CardTitle>Wide Selection</CardTitle>
                <CardDescription>
                  Thousands of products across all categories
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Shield className="h-10 w-10 text-primary" />
                <CardTitle>Quality Guaranteed</CardTitle>
                <CardDescription>
                  Only the best brands and materials
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Zap className="h-10 w-10 text-primary" />
                <CardTitle>Fast Delivery</CardTitle>
                <CardDescription>
                  Quick shipping on all orders
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Wrench className="h-10 w-10 text-primary" />
                <CardTitle>Expert Support</CardTitle>
                <CardDescription>
                  Professional advice when you need it
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16">
        <div className="container">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold tracking-tight">Featured Products</h2>
            <p className="mt-2 text-muted-foreground">
              Check out our most popular items
            </p>
          </div>
          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <Card key={i} className="h-96 animate-pulse bg-muted" />
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={Number(product.id)} product={product} />
              ))}
            </div>
          ) : (
            <div className="py-12 text-center">
              <p className="text-muted-foreground">No products available yet.</p>
            </div>
          )}
          <div className="mt-8 text-center">
            <Button onClick={() => navigate({ to: '/products' })}>
              View All Products
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
