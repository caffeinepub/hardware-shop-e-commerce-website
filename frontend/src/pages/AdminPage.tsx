import { useState } from 'react';
import { useIsCallerAdmin, useGetAllProducts, useAddProduct, useRemoveProduct } from '@/hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ProductCategory } from '@/backend';
import { toast } from 'sonner';
import { Trash2, Plus } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';

const categoryLabels: Record<ProductCategory, string> = {
  [ProductCategory.buildingMaterials]: 'Building Materials',
  [ProductCategory.tools]: 'Tools',
  [ProductCategory.hardware]: 'Hardware',
  [ProductCategory.safetyEquipment]: 'Safety Equipment',
  [ProductCategory.electricalSupplies]: 'Electrical Supplies',
  [ProductCategory.plumbingSupplies]: 'Plumbing Supplies',
};

export default function AdminPage() {
  const navigate = useNavigate();
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const { data: products = [], isLoading: productsLoading } = useGetAllProducts();
  const addProduct = useAddProduct();
  const removeProduct = useRemoveProduct();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<ProductCategory>(ProductCategory.tools);
  const [stockQuantity, setStockQuantity] = useState('');

  if (adminLoading) {
    return (
      <div className="container py-16">
        <Card className="h-64 animate-pulse bg-muted" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container py-16">
        <Card>
          <CardContent className="py-16 text-center">
            <h2 className="mb-2 text-2xl font-bold">Access Denied</h2>
            <p className="mb-6 text-muted-foreground">You need admin privileges to access this page</p>
            <Button onClick={() => navigate({ to: '/' })}>
              Go to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !description.trim() || !price || !stockQuantity) {
      toast.error('Please fill in all fields');
      return;
    }

    const priceInCents = Math.round(parseFloat(price) * 100);
    if (isNaN(priceInCents) || priceInCents <= 0) {
      toast.error('Please enter a valid price');
      return;
    }

    const stock = parseInt(stockQuantity);
    if (isNaN(stock) || stock < 0) {
      toast.error('Please enter a valid stock quantity');
      return;
    }

    try {
      await addProduct.mutateAsync({
        name: name.trim(),
        description: description.trim(),
        price: BigInt(priceInCents),
        category,
        image: null,
        stockQuantity: BigInt(stock),
      });
      toast.success('Product added successfully!');
      setName('');
      setDescription('');
      setPrice('');
      setStockQuantity('');
    } catch (error) {
      toast.error('Failed to add product');
      console.error(error);
    }
  };

  const handleRemove = async (productId: bigint) => {
    try {
      await removeProduct.mutateAsync(productId);
      toast.success('Product removed successfully!');
    } catch (error) {
      toast.error('Failed to remove product');
      console.error(error);
    }
  };

  return (
    <div className="container py-8">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">Admin Dashboard</h1>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Add New Product</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Hammer"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Product description..."
                  rows={3}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Price ($)</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={category} onValueChange={(value) => setCategory(value as ProductCategory)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(categoryLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="stock">Stock Quantity</Label>
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  placeholder="0"
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={addProduct.isPending}>
                <Plus className="mr-2 h-4 w-4" />
                {addProduct.isPending ? 'Adding...' : 'Add Product'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Manage Products</CardTitle>
          </CardHeader>
          <CardContent>
            {productsLoading ? (
              <div className="h-64 animate-pulse rounded bg-muted" />
            ) : products.length === 0 ? (
              <p className="py-8 text-center text-muted-foreground">No products yet</p>
            ) : (
              <div className="max-h-[600px] overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((product) => (
                      <TableRow key={Number(product.id)}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell>${(Number(product.price) / 100).toFixed(2)}</TableCell>
                        <TableCell>{Number(product.stockQuantity)}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemove(product.id)}
                            disabled={removeProduct.isPending}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
