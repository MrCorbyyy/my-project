import { useState } from "react";
import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import Dashboard, { type RecentOrder } from "./pages/Dashboard";
import Products from "./pages/Products";
import PosCheckout from "./pages/PosCheckout";
import { initialProducts, type Product } from "./data/products";

const initialOrders: RecentOrder[] = [
  {
    name: "Eric Mills",
    id: "#12345",
    amount: "GH₵120.00",
    status: "Completed",
    initials: "EM",
    color: "bg-amber-100 text-amber-800",
  },
  {
    name: "Ursula Aseye",
    id: "#12344",
    amount: "GH₵89.00",
    status: "Processing",
    initials: "UA",
    color: "bg-orange-100 text-orange-700",
  },
  {
    name: "Nana Kweku",
    id: "#12343",
    amount: "GH₵250.00",
    status: "Completed",
    initials: "NK",
    color: "bg-rose-100 text-rose-700",
  },
  {
    name: "Asante Richardda",
    id: "#12342",
    amount: "GH₵65.00",
    status: "Pending",
    initials: "AR",
    color: "bg-pink-100 text-pink-700",
  },
];

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [recentOrders, setRecentOrders] =
    useState<RecentOrder[]>(initialOrders);

  function handleCompleteSale(
    soldItems: { productId: string; quantity: number }[],
    saleMeta?: {
      receiptNumber: string;
      total: number;
      paymentMethod: string;
    }
  ) {
    const soldMap = new Map<string, number>();
    for (const item of soldItems) {
      soldMap.set(
        item.productId,
        (soldMap.get(item.productId) ?? 0) + item.quantity
      );
    }

    setProducts((prev) =>
      prev.map((product) => {
        const qtySold = soldMap.get(product.id);
        if (!qtySold) return product;
        return {
          ...product,
          stock: Math.max(0, product.stock - qtySold),
          sales: product.sales + qtySold,
        };
      })
    );

    if (saleMeta) {
      setRecentOrders((prev) => [
        {
          name: `Walk-in · ${saleMeta.paymentMethod}`,
          id: saleMeta.receiptNumber,
          amount: `GH₵${saleMeta.total.toFixed(2)}`,
          status: "Completed",
          initials: "WK",
          color: "bg-amber-100 text-amber-800",
        },
        ...prev.slice(0, 3),
      ]);
    }
  }

  return (
    <div className="min-h-screen bg-[#111113] p-2 lg:h-screen lg:p-2.5">
      <div className="flex min-h-[calc(100vh-16px)] flex-col overflow-hidden rounded-[22px] border border-white/10 bg-[#1e1e22] lg:h-full lg:min-h-0 lg:flex-row">

        {/* Sidebar */}
        <Sidebar activeItem={activePage} onSelect={setActivePage} />

        {/* Main Application Area */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">

          {/* Header */}
          <Header />

          {/* White Dashboard Container */}
          <main className="flex min-h-0 flex-1 flex-col px-3 pb-3 lg:pl-0 lg:pr-4 lg:pb-4">
            <div className="min-h-0 flex-1 overflow-y-auto rounded-[20px] bg-white p-5 shadow-sm lg:p-6">
              {activePage === "POS Checkout" ? (
                <PosCheckout
                  products={products}
                  onCompleteSale={handleCompleteSale}
                />
              ) : activePage === "Products" ? (
                <Products products={products} setProducts={setProducts} />
              ) : activePage === "Dashboard" ? (
                <Dashboard
                  products={products}
                  recentOrders={recentOrders}
                  onNavigate={setActivePage}
                />
              ) : (
                <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 bg-[#fafafa] p-8 text-center">
                  <h2 className="text-lg font-bold text-zinc-900">
                    {activePage}
                  </h2>
                  <p className="mt-1 text-xs text-zinc-500">
                    This section is not built yet. Switch to Dashboard, POS Checkout, or Products.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActivePage("Dashboard")}
                    className="mt-4 rounded-xl bg-[#18181b] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#27272a]"
                  >
                    Back to Dashboard
                  </button>
                </div>
              )}
            </div>
          </main>

        </div>
      </div>
    </div>
  );
}

export default App;
