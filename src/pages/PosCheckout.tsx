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
  Building2,
  CheckCircle2,
  AlertCircle,
  ShoppingCart,
  Receipt,
  Printer,
  X,
  RotateCcw,
  Zap,
  Building2Icon,
} from "lucide-react";
import { categories, type Category, type Product } from "../data/products";
import ProductImage from "../components/ProductImage";

type PaymentMethod = "Cash" | "Mobile Money" | "Card" | "Bank Transfer";

const TAX_RATE = 0.125;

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
    price: number;
    quantity: number;
    taxable: boolean;
  }[];
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentRef?: string;
  amountTendered: number;
  changeDue: number;
}

interface PosCheckoutProps {
  products: Product[];
  onCompleteSale: (
    items: { productId: string; quantity: number }[],
    saleMeta?: { receiptNumber: string; total: number; paymentMethod: PaymentMethod }
  ) => void;
}

export default function PosCheckout({
  products,
  onCompleteSale,
}: PosCheckoutProps) {
  const scannerInputRef = useRef<HTMLInputElement>(null);

  const [barcodeInput, setBarcodeInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"All" | Category>(
    "All"
  );
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discountPercent, setDiscountPercent] = useState<string>("0");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [cashTendered, setCashTendered] = useState<string>("");
  const [paymentRef, setPaymentRef] = useState<string>("");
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

  const quickAddProducts = useMemo(
    () =>
      [...products]
        .filter((p) => p.stock > 0)
        .sort((a, b) => b.sales - a.sales)
        .slice(0, 4),
    [products]
  );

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

  const taxableSubtotal = useMemo(
    () =>
      cartDetails.reduce(
        (sum, item) => (item.product.taxable ? sum + item.lineTotal : sum),
        0
      ),
    [cartDetails]
  );

  const parsedDiscount = Math.min(100, Math.max(0, Number(discountPercent) || 0));
  const discountAmount = (subtotal * parsedDiscount) / 100;
  const discountedTaxableBase =
    taxableSubtotal * (1 - parsedDiscount / 100);
  const taxAmount = discountedTaxableBase * TAX_RATE;
  const totalAmount = Math.max(0, subtotal - discountAmount + taxAmount);

  const parsedTendered = Number(cashTendered) || 0;
  const changeDue =
    paymentMethod === "Cash" ? Math.max(0, parsedTendered - totalAmount) : 0;

  const canCompleteSale =
    cartDetails.length > 0 &&
    (paymentMethod !== "Cash" || parsedTendered >= totalAmount);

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
      message: `Added ${product.name} to cart`,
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
        message: `No product found for barcode "${barcodeInput.trim()}".`,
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
    setPaymentRef("");
    scannerInputRef.current?.focus();
  }

  function handleCompleteSale() {
    if (!canCompleteSale) return;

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
        price: d.product.price,
        quantity: d.quantity,
        taxable: d.product.taxable,
      })),
      subtotal,
      discountPercent: parsedDiscount,
      discountAmount,
      taxAmount,
      total: totalAmount,
      paymentMethod,
      paymentRef: paymentRef.trim() || undefined,
      amountTendered: paymentMethod === "Cash" ? parsedTendered : totalAmount,
      changeDue,
    };

    onCompleteSale(saleItems, {
      receiptNumber: completedReceipt.receiptNumber,
      total: totalAmount,
      paymentMethod,
    });
    setReceipt(completedReceipt);
    setCart([]);
    setDiscountPercent("0");
    setCashTendered("");
    setPaymentRef("");
  }

  function closeReceipt() {
    setReceipt(null);
    scannerInputRef.current?.focus();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Checkout
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Pharmacy counter register for drugs, groceries, creams, snacks, and perfumes.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-zinc-200/80 bg-[#fafafa] px-3.5 py-2 text-xs text-zinc-600">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span>Counter Active · Scanner Ready</span>
        </div>
      </div>


      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.45fr_1fr]">

        <div className="space-y-4">

          <div className="rounded-2xl border border-[#26262a] bg-[#17171a] p-4 text-white shadow-sm">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <form onSubmit={handleBarcodeSubmit} className="space-y-1.5">
                <label
                  htmlFor="pos-barcode-input"
                  className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-300"
                >
                  <ScanBarcode size={14} className="text-amber-400" />
                  Barcode Scanner
                </label>
                <div className="flex gap-2">
                  <input
                    id="pos-barcode-input"
                    ref={scannerInputRef}
                    type="text"
                    value={barcodeInput}
                    onChange={(e) => setBarcodeInput(e.target.value)}
                    placeholder="Scan barcode & press Enter..."
                    className="w-full rounded-xl border border-white/10 bg-[#242429] px-3.5 py-2.5 font-mono text-xs text-white placeholder:font-sans placeholder:text-zinc-500 outline-none transition focus:border-amber-500"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-xl bg-amber-500 px-3.5 py-2.5 text-xs font-semibold text-[#18181b] transition hover:bg-amber-400"
                  >
                    Scan
                  </button>
                </div>
              </form>


              <div className="space-y-1.5">
                <label
                  htmlFor="pos-search-input"
                  className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-300"
                >
                  <Search size={14} className="text-amber-400" />
                  Search Products
                </label>
                <div className="relative">
                  <Search
                    size={14}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
                  />

                  <input
                    id="pos-search-input"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, SKU, or barcode..."
                    className="w-full rounded-xl border border-white/10 bg-[#242429] py-2.5 pl-9 pr-3.5 text-xs text-white placeholder:text-zinc-500 outline-none transition focus:border-amber-500"
                  />
                </div>
              </div>
            </div>


            {scanFeedback && (
              <div
                className={`mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] font-medium ${scanFeedback.type === "success"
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


          <div className="rounded-2xl border border-zinc-200/70 bg-[#fafafa] p-3.5">
            <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold text-zinc-700">
              <Zap size={13} className="text-amber-500" />
              <span>Quick-Add Products</span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {quickAddProducts.map((item) => {
                const inCart =
                  cart.find((c) => c.productId === item.id)?.quantity ?? 0;
                const remaining = item.stock - inCart;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={remaining <= 0}
                    onClick={() => addProductToCart(item)}
                    className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200/80 bg-white px-3 py-2 text-left transition hover:border-amber-400 hover:shadow-xs disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-semibold text-zinc-900">
                        {item.name}
                      </p>
                      <p className="text-[10px] font-medium text-zinc-500">
                        GH₵{item.price}
                      </p>
                    </div>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#18181b] text-white">
                      <Plus size={12} />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>


          <div className="rounded-2xl border border-zinc-200/70 bg-white p-4 shadow-sm">

            <div className="flex flex-wrap items-center gap-1.5">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full px-3.5 py-1.5 text-[11px] font-medium transition ${active
                        ? "bg-[#18181b] text-white"
                        : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900"
                      }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>


            {filteredProducts.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-zinc-200 bg-[#fafafa] py-10 text-center">
                <p className="text-xs font-medium text-zinc-600">
                  No matching products
                </p>
                <p className="mt-1 text-[11px] text-zinc-400">
                  Try another search term or category filter.
                </p>
              </div>
            ) : (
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
                      className={`group flex flex-col justify-between overflow-hidden rounded-2xl border p-3 text-left transition ${outOfStock || remaining <= 0
                          ? "cursor-not-allowed border-zinc-200/60 bg-zinc-50 opacity-55"
                          : "border-zinc-200/80 bg-[#fafafa] hover:-translate-y-0.5 hover:border-amber-400 hover:bg-white hover:shadow-md"
                        }`}
                    >
                      <div className="relative h-36 w-full overflow-hidden rounded-xl bg-zinc-100/80 p-1.5">
                        <ProductImage
                          src={product.image}
                          alt={product.name}
                          iconKey={product.iconKey}
                          iconSize={28}
                          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                        />

                        <span
                          className={`absolute right-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold shadow-xs ${outOfStock
                              ? "bg-rose-50 text-rose-600"
                              : remaining <= 15
                                ? "bg-amber-50 text-amber-700"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                        >
                          {outOfStock ? "Out of stock" : `${remaining} left`}
                        </span>
                      </div>

                      <div className="mt-3">
                        <p className="truncate text-xs font-semibold text-zinc-900">
                          {product.name}
                        </p>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between pt-1">
                        <span className="text-sm font-bold text-zinc-900">
                          GH₵{product.price.toLocaleString()}
                        </span>

                        {inCartQty > 0 ? (
                          <span className="rounded-full bg-[#18181b] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                            {inCartQty} in cart
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-200/70 px-2 py-1 text-[10px] font-semibold text-zinc-700 transition group-hover:bg-amber-500 group-hover:text-[#18181b]">
                            <Plus size={11} />
                            Add
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>


        <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-md">
          <div>
            <div className="flex items-center justify-between bg-[#17171a] px-5 py-4 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                  <ShoppingCart size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold tracking-tight text-white">
                      Cart
                    </h2>
                    {totalUnits > 0 && (
                      <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-[#18181b]">
                        {totalUnits}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    {cartDetails.length === 0
                      ? "No items added yet"
                      : `${cartDetails.length} ${cartDetails.length === 1 ? "line" : "lines"} · Ready for checkout`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {cartDetails.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearCart}
                    className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 transition hover:bg-white/10 hover:text-white"
                  >
                    <RotateCcw size={12} />
                    Clear
                  </button>
                )}
              </div>
            </div>


            <div className="max-h-[270px] divide-y divide-zinc-100 overflow-y-auto px-4 py-2">
              {cartDetails.length === 0 ? (
                <div className="my-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 bg-[#fafafa] px-5 py-10 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-500">
                    <ScanBarcode size={22} />
                  </div>
                  <p className="text-xs font-semibold text-zinc-800">
                    Your cart is empty
                  </p>
                  <p className="mt-1 max-w-[220px] text-[11px] leading-relaxed text-zinc-400">
                    Scan a product barcode or tap any item on the left to start ringing up a sale.
                  </p>
                </div>
              ) : (
                cartDetails.map(({ product, quantity, lineTotal }) => (
                  <div
                    key={product.id}
                    className="group flex items-center justify-between gap-2.5 py-3 transition"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-zinc-100/80 p-1 ring-1 ring-zinc-200/70">
                        <ProductImage
                          src={product.image}
                          alt={product.name}
                          iconKey={product.iconKey}
                          iconSize={17}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-zinc-900">
                          {product.name}
                        </p>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-zinc-500">
                          <span className="tabular-nums">
                            GH₵{product.price.toFixed(2)} / unit
                          </span>
                          {!product.taxable && (
                            <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700">
                              Tax-exempt
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <div className="flex items-center rounded-full border border-zinc-200 bg-zinc-50 p-0.5">
                        <button
                          type="button"
                          aria-label={`Decrease ${product.name}`}
                          onClick={() => updateCartQuantity(product.id, -1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full text-zinc-500 transition hover:bg-white hover:text-zinc-900 hover:shadow-xs"
                        >
                          <Minus size={11} />
                        </button>
                        <span className="min-w-[22px] text-center text-[11px] font-bold tabular-nums text-zinc-900">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase ${product.name}`}
                          onClick={() => updateCartQuantity(product.id, 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full text-zinc-500 transition hover:bg-white hover:text-zinc-900 hover:shadow-xs"
                        >
                          <Plus size={11} />
                        </button>
                      </div>

                      <span className="w-16 text-right text-xs font-bold tabular-nums text-zinc-900">
                        GH₵{lineTotal.toFixed(2)}
                      </span>

                      <button
                        type="button"
                        aria-label={`Remove ${product.name}`}
                        onClick={() => removeFromCart(product.id)}
                        className="rounded-lg p-1.5 text-zinc-300 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>


          <div className="space-y-4 border-t border-zinc-200/70 bg-[#fafafa] p-4 sm:p-5">
            {/* Receipt-style Summary Card */}
            <div className="space-y-2.5 rounded-2xl border border-zinc-200/70 bg-white p-4 text-xs shadow-xs">
              <div className="flex items-center justify-between text-zinc-500">
                <span>Subtotal</span>
                <span className="font-semibold tabular-nums text-zinc-900">
                  GH₵{subtotal.toFixed(2)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 text-zinc-500">
                <div className="flex items-center gap-1.5">
                  <label htmlFor="pos-discount">Discount</label>
                  <div className="flex items-center gap-1">
                    {["0", "5", "10"].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setDiscountPercent(pct)}
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold transition ${discountPercent === pct
                            ? "bg-[#18181b] text-white"
                            : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"
                          }`}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                </div>
                <div className="relative flex items-center">
                  <input
                    id="pos-discount"
                    type="number"
                    min="0"
                    max="100"
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(e.target.value)}
                    className="w-14 rounded-lg border border-zinc-200 bg-zinc-50 py-1 pl-2 pr-5 text-right text-xs font-semibold tabular-nums text-zinc-800 outline-none focus:border-amber-500"
                  />
                  <span className="pointer-events-none absolute right-2 text-[10px] text-zinc-400">
                    %
                  </span>
                </div>
              </div>

              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-emerald-600">
                  <span>Discount Savings</span>
                  <span className="font-semibold tabular-nums">
                    -GH₵{discountAmount.toFixed(2)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between text-zinc-500">
                <span>Tax (12.5% where applicable)</span>
                <span className="font-semibold tabular-nums text-zinc-800">
                  GH₵{taxAmount.toFixed(2)}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-dashed border-zinc-200 pt-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Total Amount
                </span>
                <span className="text-lg font-extrabold tracking-tight tabular-nums text-zinc-900">
                  GH₵{totalAmount.toFixed(2)}
                </span>
              </div>
            </div>

          
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Payment Method
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                  {label:'Cash', icon: Banknote},
                  {label:'Mobile Money', icon: Smartphone},
                  {label: 'Card', icon: CreditCard},
                  {label: 'Bank Transfer', icon: Building2Icon}
                  ] as const
                ).map(({ label, icon: PayIcon }) => {
                  const active = paymentMethod === label;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setPaymentMethod(label)}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-[11px] font-semibold transition ${active
                          ? "border-[#17171a] bg-[#17171a] text-white shadow-xs"
                          : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50"
                        }`}
                    >
                      <PayIcon
                        size={14}
                        className={active ? "text-amber-400" : "text-zinc-400"}
                      />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>


            {paymentMethod === "Cash" ? (
              <div className="space-y-2.5 rounded-2xl border border-zinc-200/70 bg-white p-3.5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="cash-tendered"
                    className="text-[11px] font-semibold text-zinc-700"
                  >
                    Cash Received (GH₵)
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {totalAmount > 0 && (
                      <button
                        type="button"
                        onClick={() => setCashTendered(totalAmount.toFixed(2))}
                        className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 transition hover:bg-amber-500/25"
                      >
                        Exact
                      </button>
                    )}
                    {[50, 100, 200, 500].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setCashTendered(String(amt))}
                        className="rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-600 transition hover:bg-zinc-200"
                      >
                        {amt}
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
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5 text-xs font-bold tabular-nums text-zinc-900 outline-none transition focus:border-amber-500 focus:bg-white"
                />

                <div
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs ${totalAmount > 0 && parsedTendered < totalAmount
                      ? "bg-amber-50 text-amber-700"
                      : "bg-emerald-50 text-emerald-700"
                    }`}
                >
                  <span className="font-medium">
                    {totalAmount > 0 && parsedTendered < totalAmount
                      ? "Remaining Needed"
                      : "Change Due"}
                  </span>
                  <span className="font-bold tabular-nums">
                    GH₵
                    {totalAmount > 0 && parsedTendered < totalAmount
                      ? (totalAmount - parsedTendered).toFixed(2)
                      : changeDue.toFixed(2)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-zinc-200/70 bg-white p-3.5 shadow-xs">
                <label
                  htmlFor="payment-ref"
                  className="mb-1.5 block text-[11px] font-semibold text-zinc-700"
                >
                  {paymentMethod === "Mobile Money"
                    ? "MoMo Number / Transaction Ref (Optional)"
                    : paymentMethod === "Card"
                      ? "Card Terminal Reference (Optional)"
                      : "Bank Transfer Reference (Optional)"}
                </label>
                <input
                  id="payment-ref"
                  type="text"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  placeholder="Enter reference..."
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5 text-xs text-zinc-900 outline-none transition focus:border-amber-500 focus:bg-white"
                />
              </div>
            )}



            <div className="flex justify-center pt-1">
              <button
                type="button"
                disabled={!canCompleteSale}
                onClick={handleCompleteSale}
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-amber-500 px-6 py-2.5 text-xs font-bold text-[#18181b] shadow-md shadow-amber-500/25 transition hover:-translate-y-0.5 hover:bg-amber-400 active:translate-y-0 disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-400 disabled:shadow-none disabled:hover:translate-y-0"
              >
                <Receipt size={14} />
                <span>Complete Sale</span>
                <span className="rounded-full bg-[#18181b]/10 px-2 py-0.5 text-[11px] font-extrabold tabular-nums">
                  GH₵{totalAmount.toFixed(2)}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>


      {receipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]">
          <div
            id="pos-receipt-print"
            className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between border-b border-zinc-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <CheckCircle2 size={20} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-zinc-900">
                    Quantro Pharmacy & Mart
                  </h2>
                  <p className="font-mono text-[10px] text-zinc-400">
                    Receipt {receipt.receiptNumber}
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close receipt"
                onClick={closeReceipt}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 print:hidden"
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
              {receipt.paymentRef && (
                <div className="flex justify-between text-[11px] text-zinc-500">
                  <span>Reference</span>
                  <span className="font-mono text-zinc-700">
                    {receipt.paymentRef}
                  </span>
                </div>
              )}

              <div className="divide-y divide-zinc-100 border-y border-zinc-100 py-2">
                {receipt.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between py-1.5"
                  >
                    <div>
                      <p className="font-medium text-zinc-800">{item.name}</p>
                      <p className="text-[10px] text-zinc-400">
                        {item.quantity} × GH₵{item.price.toFixed(2)}
                        {!item.taxable ? " · Exempt" : ""}
                      </p>
                    </div>
                    <span className="font-semibold text-zinc-900">
                      GH₵{(item.price * item.quantity).toFixed(2)}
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
                <div className="flex justify-between text-zinc-500">
                  <span>Tax</span>
                  <span>GH₵{receipt.taxAmount.toFixed(2)}</span>
                </div>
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

            <div className="mt-5 flex gap-2.5 print:hidden">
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
