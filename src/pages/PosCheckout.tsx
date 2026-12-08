import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ScanBarcode,
  Search,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Banknote,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  ShoppingCart,
  Receipt,
  Printer,
  X,
  RotateCcw,
} from "lucide-react";
import { categories, type Category, type Product } from "../data/products";

type PaymentMethod = "Cash" | "Card" | "Mobile Money";

interface CartItem {
  productId: string;
  quantity: number;
}

interface CompletedReceipt {
  receiptNumber: string;
  timestamp: string;
  items: {
    id: string;
    name: string;
    sku: string;
    price: number;
    quantity: number;
  }[];
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  total: number;
  paymentMethod: PaymentMethod;
  amountTendered: number;
  changeDue: number;
}

interface PosCheckoutProps {
  products: Product[];
  onCompleteSale: (items: { productId: string; quantity: number }[]) => void;
}

export default function PosCheckout({
  products,
  onCompleteSale,
}: PosCheckoutProps) {
  const scannerInputRef = useRef<HTMLInputElement>(null);

  const [barcodeInput, setBarcodeInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"All" | Category>("All");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discountPercent, setDiscountPercent] = useState<string>("0");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [cashTendered, setCashTendered] = useState<string>("");
  const [scanFeedback, setScanFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [receipt, setReceipt] = useState<CompletedReceipt | null>(null);

  useEffect(() => {
    scannerInputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!scanFeedback) return;
    const timer = window.setTimeout(() => setScanFeedback(null), 3200);
    return () => window.clearTimeout(timer);
  }, [scanFeedback]);

  const productLookup = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of products) {
      map.set(p.id, p);
    }
    return map;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      const matchesCat =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.barcode.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, searchQuery, selectedCategory]);

  const cartDetails = useMemo(() => {
    return cart
      .map((entry) => {
        const product = productLookup.get(entry.productId);
        if (!product) return null;
        return {
          product,
          quantity: entry.quantity,
          lineTotal: product.price * entry.quantity,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [cart, productLookup]);

  const totalUnits = useMemo(
    () => cartDetails.reduce((sum, item) => sum + item.quantity, 0),
    [cartDetails]
  );

  const subtotal = useMemo(
    () => cartDetails.reduce((sum, item) => sum + item.lineTotal, 0),
    [cartDetails]
  );

  const parsedDiscount = Math.min(100, Math.max(0, Number(discountPercent) || 0));
  const discountAmount = (subtotal * parsedDiscount) / 100;
  const totalDue = Math.max(0, subtotal - discountAmount);

  const parsedTendered = Number(cashTendered) || 0;
  const changeDue =
    paymentMethod === "Cash" ? Math.max(0, parsedTendered - totalDue) : 0;

  const canCheckout =
    cartDetails.length > 0 &&
    (paymentMethod !== "Cash" || parsedTendered >= totalDue);

  function addProductToCart(product: Product) {
    if (product.stock <= 0) {
      setScanFeedback({
        type: "error",
        message: `${product.name} is out of stock.`,
      });
      return;
    }

    const existing = cart.find((c) => c.productId === product.id);
    const currentQty = existing?.quantity ?? 0;

    if (currentQty >= product.stock) {
      setScanFeedback({
        type: "error",
        message: `Only ${product.stock} units of ${product.name} available.`,
      });
      return;
    }

    setCart((prev) => {
      if (existing) {
        return prev.map((c) =>
          c.productId === product.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { productId: product.id, quantity: 1 }];
    });

    setScanFeedback({
      type: "success",
      message: `Added ${product.name} (${product.barcode})`,
    });
  }

  function handleBarcodeSubmit(e: FormEvent) {
    e.preventDefault();
    const code = barcodeInput.trim().toLowerCase();
    if (!code) return;

    const match = products.find(
      (p) =>
        p.barcode.toLowerCase() === code || p.sku.toLowerCase() === code
    );

    if (!match) {
      setScanFeedback({
        type: "error",
        message: `No product found matching code "${barcodeInput.trim()}".`,
      });
      setBarcodeInput("");
      scannerInputRef.current?.focus();
      return;
    }

    addProductToCart(match);
    setBarcodeInput("");
    scannerInputRef.current?.focus();
  }

  function updateCartQuantity(productId: string, delta: number) {
    const product = productLookup.get(productId);
    if (!product) return;

    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          if (nextQty > product.stock) {
            setScanFeedback({
              type: "error",
              message: `Only ${product.stock} units of ${product.name} in stock.`,
            });
            return item;
          }
          return { ...item, quantity: nextQty };
        })
        .filter((item): item is CartItem => item !== null)
    );
  }

  function removeFromCart(productId: string) {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }

  function handleClearCart() {
    setCart([]);
    setDiscountPercent("0");
    setCashTendered("");
    scannerInputRef.current?.focus();
  }

  function handleCompletePayment() {
    if (!canCheckout) return;

    const saleItems = cartDetails.map((d) => ({
      productId: d.product.id,
      quantity: d.quantity,
    }));

    const completedReceipt: CompletedReceipt = {
      receiptNumber: `QNT-${Math.floor(100000 + Math.random() * 900000)}`,
      timestamp: new Date().toLocaleString(),
      items: cartDetails.map((d) => ({
        id: d.product.id,
        name: d.product.name,
        sku: d.product.sku,
        price: d.product.price,
        quantity: d.quantity,
      })),
      subtotal,
      discountPercent: parsedDiscount,
      discountAmount,
      total: totalDue,
      paymentMethod,
      amountTendered: paymentMethod === "Cash" ? parsedTendered : totalDue,
      changeDue,
    };

    onCompleteSale(saleItems);
    setReceipt(completedReceipt);
    setCart([]);
    setDiscountPercent("0");
    setCashTendered("");
  }

  function closeReceipt() {
    setReceipt(null);
    scannerInputRef.current?.focus();
  }

  const sampleBarcodes = products.filter((p) => p.stock > 0).slice(0, 3);

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            POS Checkout
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Scan customer items by barcode or tap products to ring up a sale.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-zinc-200/80 bg-[#fafafa] px-3.5 py-2 text-xs text-zinc-600">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span>Register Active · Scanner Ready</span>
        </div>
      </div>

      {/* Two-Column POS Layout */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.45fr_1fr]">
        {/* Left: Barcode Scanner + Catalog */}
        <div className="space-y-4">
          {/* Barcode Scanner Card */}
          <div className="rounded-2xl border border-[#26262a] bg-[#17171a] p-4 text-white shadow-sm">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
                  <ScanBarcode size={17} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">
                    Barcode Scanner
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    Scan barcode or enter SKU / barcode and press Enter
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] text-zinc-400">Quick scan:</span>
                {sampleBarcodes.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => addProductToCart(sample)}
                    className="rounded-lg border border-white/10 bg-[#26262b] px-2 py-1 font-mono text-[10px] text-amber-300 transition hover:border-amber-400/40 hover:bg-[#2f2f36]"
                  >
                    {sample.barcode}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleBarcodeSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <ScanBarcode
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
                />
                <input
                  ref={scannerInputRef}
                  type="text"
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  placeholder="Ready for barcode scan (e.g. 8901042000112)..."
                  className="w-full rounded-xl border border-white/10 bg-[#242429] py-2.5 pl-10 pr-4 font-mono text-xs text-white placeholder:font-sans placeholder:text-zinc-500 outline-none transition focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                className="rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-semibold text-[#18181b] transition hover:bg-amber-400"
              >
                Scan Item
              </button>
            </form>

            {scanFeedback && (
              <div
                className={`mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] font-medium ${
                  scanFeedback.type === "success"
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "bg-rose-500/15 text-rose-300"
                }`}
              >
                {scanFeedback.type === "success" ? (
                  <CheckCircle2 size={14} />
                ) : (
                  <AlertCircle size={14} />
                )}
                <span>{scanFeedback.message}</span>
              </div>
            )}
          </div>

          {/* Search & Category Filters */}
          <div className="rounded-2xl border border-zinc-200/70 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-full px-3 py-1.5 text-[11px] font-medium transition ${
                        active
                          ? "bg-[#18181b] text-white"
                          : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="relative min-w-[200px]">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter products..."
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 py-2 pl-9 pr-3 text-xs text-zinc-800 placeholder:text-zinc-400 outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Product Quick-Tap Grid */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => {
                const inCartQty =
                  cart.find((c) => c.productId === product.id)?.quantity ?? 0;
                const remaining = product.stock - inCartQty;
                const outOfStock = product.stock === 0;

                return (
                  <button
                    key={product.id}
                    type="button"
                    disabled={outOfStock || remaining <= 0}
                    onClick={() => addProductToCart(product)}
                    className={`group flex flex-col justify-between overflow-hidden rounded-2xl border p-3 text-left transition ${
                      outOfStock || remaining <= 0
                        ? "cursor-not-allowed border-zinc-200/60 bg-zinc-50 opacity-55"
                        : "border-zinc-200/80 bg-[#fafafa] hover:-translate-y-0.5 hover:border-amber-400 hover:bg-white hover:shadow-md"
                    }`}
                  >
                    <div className="relative h-28 w-full overflow-hidden rounded-xl bg-[#f5f5f7]">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />

                      <span
                        className={`absolute right-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold shadow-xs backdrop-blur-xs ${
                          outOfStock
                            ? "bg-rose-50/95 text-rose-600"
                            : product.stock <= 15
                            ? "bg-amber-50/95 text-amber-700"
                            : "bg-emerald-50/95 text-emerald-700"
                        }`}
                      >
                        {outOfStock ? "Out" : `${remaining} left`}
                      </span>
                    </div>

                    <div className="mt-3">
                      <p className="truncate text-xs font-semibold text-zinc-900">
                        {product.name}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[10px] text-zinc-400">
                        {product.barcode}
                      </p>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between border-t border-zinc-200/60 pt-2.5">
                      <span className="text-sm font-bold text-zinc-900">
                        GH₵{product.price.toLocaleString()}
                      </span>
                      {inCartQty > 0 ? (
                        <span className="rounded-full bg-[#18181b] px-2 py-0.5 text-[10px] font-semibold text-white">
                          {inCartQty} in cart
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-zinc-400 group-hover:text-amber-600">
                          Tap to add
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Current Sale / Cart & Payment */}
        <div className="flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-[#fafafa] p-5 shadow-sm">
          <div>
            {/* Cart Header */}
            <div className="flex items-center justify-between border-b border-zinc-200/70 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#18181b] text-white">
                  <ShoppingCart size={16} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-zinc-900">
                    Current Sale
                  </h2>
                  <p className="text-[10px] text-zinc-500">
                    {totalUnits} {totalUnits === 1 ? "item" : "items"} scanned
                  </p>
                </div>
              </div>

              {cartDetails.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearCart}
                  className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-zinc-500 transition hover:bg-zinc-200/70 hover:text-zinc-900"
                >
                  <RotateCcw size={12} />
                  Clear
                </button>
              )}
            </div>

            {/* Cart Items */}
            <div className="my-4 max-h-[290px] space-y-2.5 overflow-y-auto pr-1">
              {cartDetails.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-white px-4 py-10 text-center">
                  <ScanBarcode size={24} className="mb-2 text-zinc-300" />
                  <p className="text-xs font-medium text-zinc-600">
                    Cart is empty
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-400">
                    Scan a product barcode or tap an item on the left.
                  </p>
                </div>
              ) : (
                cartDetails.map(({ product, quantity, lineTotal }) => {
                  return (
                    <div
                      key={product.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200/70 bg-white p-3"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-10 w-10 shrink-0 rounded-lg bg-[#f5f5f7] object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-zinc-900">
                            {product.name}
                          </p>
                          <p className="text-[10px] text-zinc-400">
                            GH₵{product.price.toLocaleString()} each
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <div className="flex items-center rounded-lg border border-zinc-200 bg-zinc-50">
                          <button
                            type="button"
                            aria-label={`Decrease ${product.name}`}
                            onClick={() => updateCartQuantity(product.id, -1)}
                            className="p-1.5 text-zinc-500 transition hover:text-zinc-900"
                          >
                            <Minus size={11} />
                          </button>
                          <span className="min-w-[22px] text-center text-[11px] font-semibold text-zinc-900">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase ${product.name}`}
                            onClick={() => updateCartQuantity(product.id, 1)}
                            className="p-1.5 text-zinc-500 transition hover:text-zinc-900"
                          >
                            <Plus size={11} />
                          </button>
                        </div>

                        <span className="w-16 text-right text-xs font-semibold text-zinc-900">
                          GH₵{lineTotal.toLocaleString()}
                        </span>

                        <button
                          type="button"
                          aria-label={`Remove ${product.name}`}
                          onClick={() => removeFromCart(product.id)}
                          className="rounded-lg p-1 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Totals & Payment Section */}
          <div className="space-y-4 border-t border-zinc-200/70 pt-4">
            {/* Subtotal & Discount */}
            <div className="space-y-2 rounded-xl border border-zinc-200/70 bg-white p-3.5 text-xs">
              <div className="flex items-center justify-between text-zinc-500">
                <span>Subtotal</span>
                <span className="font-medium text-zinc-800">
                  GH₵{subtotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex items-center justify-between text-zinc-500">
                <label htmlFor="pos-discount">Discount (%)</label>
                <input
                  id="pos-discount"
                  type="number"
                  min="0"
                  max="100"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(e.target.value)}
                  className="w-16 rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1 text-right text-xs font-medium text-zinc-800 outline-none focus:border-amber-500"
                />
              </div>

              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-emerald-600">
                  <span>Discount Savings</span>
                  <span>
                    -GH₵{discountAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-zinc-100 pt-2 text-sm font-bold text-zinc-900">
                <span>Total Due</span>
                <span>
                  GH₵{totalDue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Payment Methods */}
            <div>
              <p className="mb-2 text-[11px] font-semibold text-zinc-700">
                Payment Method
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { label: "Cash", icon: Banknote },
                    { label: "Card", icon: CreditCard },
                    { label: "Mobile Money", icon: Smartphone },
                  ] as const
                ).map(({ label, icon: PayIcon }) => {
                  const active = paymentMethod === label;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setPaymentMethod(label)}
                      className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-2.5 text-[11px] font-semibold transition ${
                        active
                          ? "border-[#18181b] bg-[#18181b] text-white"
                          : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
                      }`}
                    >
                      <PayIcon size={15} />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cash Tendered & Change */}
            {paymentMethod === "Cash" && (
              <div className="space-y-2 rounded-xl border border-zinc-200/70 bg-white p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="cash-tendered"
                    className="text-[11px] font-medium text-zinc-600"
                  >
                    Amount Tendered (GH₵)
                  </label>
                  <div className="flex gap-1">
                    {totalDue > 0 && (
                      <button
                        type="button"
                        onClick={() => setCashTendered(totalDue.toFixed(2))}
                        className="rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 hover:bg-amber-100"
                      >
                        Exact
                      </button>
                    )}
                    {[500, 1000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setCashTendered(String(amt))}
                        className="rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-700 hover:bg-zinc-200"
                      >
                        GH₵{amt}
                      </button>
                    ))}
                  </div>
                </div>

                <input
                  id="cash-tendered"
                  type="number"
                  min="0"
                  step="0.01"
                  value={cashTendered}
                  onChange={(e) => setCashTendered(e.target.value)}
                  placeholder="Enter cash received..."
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs font-semibold text-zinc-900 outline-none focus:border-amber-500"
                />

                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-500">Change Due</span>
                  <span className="font-bold text-emerald-600">
                    GH₵{changeDue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            )}

            {/* Complete Payment Button */}
            <button
              type="button"
              disabled={!canCheckout}
              onClick={handleCompletePayment}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-xs font-bold text-[#18181b] shadow-sm transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-400"
            >
              <Receipt size={15} />
              <span>
                Complete Payment · GH₵
                {totalDue.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Receipt Modal */}
      {receipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-zinc-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <CheckCircle2 size={20} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-zinc-900">
                    Payment Successful
                  </h2>
                  <p className="font-mono text-[10px] text-zinc-400">
                    {receipt.receiptNumber}
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close receipt"
                onClick={closeReceipt}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between text-[11px] text-zinc-500">
                <span>Date</span>
                <span>{receipt.timestamp}</span>
              </div>
              <div className="flex justify-between text-[11px] text-zinc-500">
                <span>Payment Method</span>
                <span className="font-semibold text-zinc-800">
                  {receipt.paymentMethod}
                </span>
              </div>

              <div className="divide-y divide-zinc-100 border-y border-zinc-100 py-2">
                {receipt.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between py-1.5"
                  >
                    <div>
                      <p className="font-medium text-zinc-800">{item.name}</p>
                      <p className="text-[10px] text-zinc-400">
                        {item.quantity} × GH₵{item.price.toLocaleString()}
                      </p>
                    </div>
                    <span className="font-semibold text-zinc-900">
                      GH₵{(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between text-zinc-500">
                  <span>Subtotal</span>
                  <span>GH₵{receipt.subtotal.toFixed(2)}</span>
                </div>
                {receipt.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount ({receipt.discountPercent}%)</span>
                    <span>-GH₵{receipt.discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-1 text-sm font-bold text-zinc-900">
                  <span>Total Paid</span>
                  <span>GH₵{receipt.total.toFixed(2)}</span>
                </div>
                {receipt.paymentMethod === "Cash" && (
                  <div className="flex justify-between text-zinc-500">
                    <span>Change Given</span>
                    <span>GH₵{receipt.changeDue.toFixed(2)}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-zinc-200 py-2.5 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50"
              >
                <Printer size={14} />
                Print Receipt
              </button>
              <button
                type="button"
                onClick={closeReceipt}
                className="flex-1 rounded-xl bg-[#18181b] py-2.5 text-xs font-semibold text-white transition hover:bg-[#27272a]"
              >
                New Sale
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

