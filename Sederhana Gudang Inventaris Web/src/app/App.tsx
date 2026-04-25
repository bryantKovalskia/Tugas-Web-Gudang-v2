import { useState, useEffect } from "react";
import {
  Plus,
  Package2,
  History,
  LayoutDashboard,
} from "lucide-react";
import { Button } from "./components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./components/ui/tabs";
import { Toaster } from "./components/ui/sonner";
import { Dashboard } from "./components/Dashboard";
import { ProductList, Product } from "./components/ProductList";
import { ProductForm } from "./components/ProductForm";
import { TransactionForm } from "./components/TransactionForm";
import {
  TransactionHistory,
  Transaction,
} from "./components/TransactionHistory";
import { toast } from "sonner";

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<
    Transaction[]
  >([]);
  const [isProductFormOpen, setIsProductFormOpen] =
    useState(false);
  const [isTransactionFormOpen, setIsTransactionFormOpen] =
    useState(false);
  const [editingProduct, setEditingProduct] =
    useState<Product | null>(null);

  useEffect(() => {
    const savedProducts = localStorage.getItem(
      "warehouse_products",
    );
    const savedTransactions = localStorage.getItem(
      "warehouse_transactions",
    );

    if (savedProducts) {
      setProducts(JSON.parse(savedProducts));
    }
    if (savedTransactions) {
      setTransactions(JSON.parse(savedTransactions));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "warehouse_products",
      JSON.stringify(products),
    );
  }, [products]);

  useEffect(() => {
    localStorage.setItem(
      "warehouse_transactions",
      JSON.stringify(transactions),
    );
  }, [transactions]);

  const handleSaveProduct = (
    productData: Omit<Product, "id"> & { id?: string },
  ) => {
    if (productData.id) {
      setProducts(
        products.map((p) =>
          p.id === productData.id
            ? { ...productData, id: productData.id }
            : p,
        ),
      );
      toast.success("Produk berhasil diperbarui");
    } else {
      const newProduct = {
        ...productData,
        id: Date.now().toString(),
      };
      setProducts([...products, newProduct]);
      toast.success("Produk berhasil ditambahkan");
    }
    setEditingProduct(null);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsProductFormOpen(true);
  };

  const handleDeleteProduct = (id: string) => {
    if (confirm("Yakin ingin menghapus produk ini?")) {
      setProducts(products.filter((p) => p.id !== id));
      toast.success("Produk berhasil dihapus");
    }
  };

  const handleSaveTransaction = (transactionData: {
    productId: string;
    type: "in" | "out";
    quantity: number;
    note: string;
  }) => {
    const product = products.find(
      (p) => p.id === transactionData.productId,
    );
    if (!product) return;

    const newStock =
      transactionData.type === "in"
        ? product.stock + transactionData.quantity
        : product.stock - transactionData.quantity;

    if (newStock < 0) {
      toast.error("Stok tidak mencukupi");
      return;
    }

    setProducts(
      products.map((p) =>
        p.id === transactionData.productId
          ? { ...p, stock: newStock }
          : p,
      ),
    );

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      productId: transactionData.productId,
      productName: product.name,
      type: transactionData.type,
      quantity: transactionData.quantity,
      note: transactionData.note,
      date: new Date().toISOString(),
    };

    setTransactions([newTransaction, ...transactions]);
    toast.success(
      `Transaksi ${transactionData.type === "in" ? "masuk" : "keluar"} berhasil dicatat`,
    );
  };

  const totalProducts = products.length;
  const totalStock = products.reduce(
    (sum, p) => sum + p.stock,
    0,
  );
  const lowStockCount = products.filter(
    (p) => p.stock <= p.minStock,
  ).length;
  const today = new Date().toDateString();
  const recentTransactions = transactions.filter(
    (t) => new Date(t.date).toDateString() === today,
  ).length;

  return (
    <>
      <Toaster />
      <div className="min-h-screen bg-background">
        <div className="border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package2 className="h-8 w-8" />
                <h1 className="text-2xl font-bold">
                  Sistem Inventaris Gudang
                </h1>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => setIsTransactionFormOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Transaksi
                </Button>
                <Button
                  onClick={() => {
                    setEditingProduct(null);
                    setIsProductFormOpen(true);
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Produk
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-6">
          <Tabs defaultValue="dashboard" className="space-y-6">
            <TabsList className="grid w-full max-w-md grid-cols-3">
              <TabsTrigger value="dashboard" className="gap-2">
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden sm:inline">
                  Dashboard
                </span>
              </TabsTrigger>
              <TabsTrigger value="products" className="gap-2">
                <Package2 className="h-4 w-4" />
                <span className="hidden sm:inline">Produk</span>
              </TabsTrigger>
              <TabsTrigger value="history" className="gap-2">
                <History className="h-4 w-4" />
                <span className="hidden sm:inline">
                  Riwayat
                </span>
              </TabsTrigger>
            </TabsList>

            <TabsContent
              value="dashboard"
              className="space-y-6"
            >
              <Dashboard
                totalProducts={totalProducts}
                totalStock={totalStock}
                lowStockCount={lowStockCount}
                recentTransactions={recentTransactions}
              />
              <div className="grid gap-6 lg:grid-cols-2">
                <ProductList
                  products={products.slice(0, 5)}
                  onEdit={handleEditProduct}
                  onDelete={handleDeleteProduct}
                />
                <TransactionHistory
                  transactions={transactions.slice(0, 10)}
                />
              </div>
            </TabsContent>

            <TabsContent value="products">
              <ProductList
                products={products}
                onEdit={handleEditProduct}
                onDelete={handleDeleteProduct}
              />
            </TabsContent>

            <TabsContent value="history">
              <TransactionHistory transactions={transactions} />
            </TabsContent>
          </Tabs>
        </div>

        <ProductForm
          open={isProductFormOpen}
          onClose={() => {
            setIsProductFormOpen(false);
            setEditingProduct(null);
          }}
          onSave={handleSaveProduct}
          editProduct={editingProduct}
        />

        <TransactionForm
          open={isTransactionFormOpen}
          onClose={() => setIsTransactionFormOpen(false)}
          onSave={handleSaveTransaction}
          products={products}
        />
      </div>
    </>
  );
}