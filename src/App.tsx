
import { useState } from "react";
import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import PosCheckout from "./pages/PosCheckout";
import { initialProducts, type Product } from "./data/products";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [products, setProducts] = useState<Product[]>(initialProducts);

  function handleCompleteSale(
    soldItems: { productId: string; quantity: number }[]
  ) {
    const soldMap = new Map<string, number>();
    for (const item of soldItems) {
      soldMap.set(item.productId, (soldMap.get(item.productId) ?? 0) + item.quantity);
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
                <Dashboard />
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
