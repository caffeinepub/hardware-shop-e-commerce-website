import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useCartStore } from '@/lib/cartStore';
import { useGetAllProducts, useGetCallerUserProfile } from '@/hooks/useQueries';
import { useInternetIdentity } from '@/hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { useMemo } from 'react';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { items, clearCart } = useCartStore();
  const { data: products = [] } = useGetAllProducts();
  const { data: userProfile } = useGetCallerUserProfile();

  const [name, setName] = useState(userProfile?.name || '');
  const [email, setEmail] = useState(userProfile?.email || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [address, setAddress] = useState(userProfile?.address || '');

  const cartWithProducts = useMemo(() => {
    return items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return { ...item, product };
    }).filter((item) => item.product);
  }, [items, products]);

  const total = useMemo(() => {
    return cartWithProducts.reduce((sum, item) => {
      return sum + Number(item.product!.price) * Number(item.quantity);
    }, 0);
  }, [cartWithProducts]);

  if (!identity) {
    return (
      <div className="container py-16">
        <Card>
          <CardContent className="py-16 text-center">
            <h2 className="mb-2 text-2xl font-bold">Please log in to checkout</h2>
            <p className="mb-6 text-muted-foreground">You need to be logged in to place an order</p>
            <Button onClick={() => navigate({ to: '/' })}>
              Go to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container py-16">
        <Card>
          <CardContent className="py-16 text-center">
            <h2 className="mb-2 text-2xl font-bold">Your cart is empty</h2>
            <p className="mb-6 text-muted-foreground">Add some products before checking out</p>
            <Button onClick={() => navigate({ to: '/products' })}>
              Browse Products
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !email.trim() || !address.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    toast.success('Order placed successfully!');
    clearCart();
    navigate({ to: '/' });
  };

  return (
    <div className="container py-8">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">Checkout</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Shipping Information</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Shipping Address *</Label>
                  <Textarea
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows={4}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" size="lg">
                  Place Order
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {cartWithProducts.map((item) => (
                  <div key={Number(item.productId)} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {item.product!.name} × {Number(item.quantity)}
                    </span>
                    <span>${((Number(item.product!.price) * Number(item.quantity)) / 100).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t pt-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>${(total / 100).toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
