import {
  useMemo,
  useState,
  type Dispatch,
  type FormEvent,
  type SetStateAction,
} from "react";
import {
  Package,
  Plus,
  Search,
  Download,
  SlidersHorizontal,
  MoreVertical,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  LayoutGrid,
  List,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import {
  categories,
  getProductStatus,
  type Category,
  type IconKey,
  type Product,
  type ProductStatus,
} from "../data/products";
import { productIconMap, productImageMap } from "../data/productIcons";

function StatusBadge({ status }: { status: ProductStatus }) {
  const styles: Record<ProductStatus, string> = {
    "In Stock": "bg-emerald-50 text-emerald-600",
    "Low Stock": "bg-amber-50 text-amber-600",
    "Out of Stock": "bg-rose-50 text-rose-600",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  );
}

interface ProductFormState {
  name: string;
  variant: string;
  sku: string;
  barcode: string;
  category: Category;
  price: string;
  stock: string;
  iconKey: IconKey;
}

const emptyForm: ProductFormState = {
  name: "",
  variant: "",
  sku: "",
  barcode: "",
  category: "Electronics",
  price: "",
  stock: "",
  iconKey: "headphones",
};

interface ProductsProps {
  products: Product[];
  setProducts: Dispatch<SetStateAction<Product[]>>;
}

export default function Products({ products, setProducts }: ProductsProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"All" | Category>(
    "All"
  );
  const [statusFilter, setStatusFilter] = useState<"All" | ProductStatus>(
    "All"
  );
  const [viewMode, setViewMode] = useState<"table" | "grid">("grid");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(emptyForm);

  const filteredProducts = useMemo(() => {
    const query = search.toLowerCase();
    return products.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(query) ||
        item.sku.toLowerCase().includes(query) ||
        item.barcode.toLowerCase().includes(query) ||
        item.variant.toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;

      const status = getProductStatus(item.stock);
      const matchesStatus =
        statusFilter === "All" || status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, selectedCategory, statusFilter]);

  const counts = useMemo(() => {
    const inStock = products.filter((p) => p.stock > 15).length;
    const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 15).length;
    const outOfStock = products.filter((p) => p.stock === 0).length;

    return {
      total: products.length,
      inStock,
      lowStock,
      outOfStock,
    };
  }, [products]);

  const summaryCards = [
    {
      title: "Total Products",
      value: counts.total.toString(),
      subtext: "Active catalog items",
      trend: "+6.2%",
      icon: Package,
      dark: true,
    },
    {
      title: "In Stock",
      value: counts.inStock.toString(),
      subtext: "Ready for fulfillment",
      trend: "+4.1%",
      icon: CheckCircle2,
    },
    {
      title: "Low Stock",
      value: counts.lowStock.toString(),
      subtext: "15 units or fewer",
      trend: "Needs restock",
      icon: AlertTriangle,
    },
    {
      title: "Out of Stock",
      value: counts.outOfStock.toString(),
      subtext: "Currently unavailable",
      trend: "Action required",
      icon: XCircle,
    },
  ];

  function openCreateModal() {
    setEditingId(null);
    const randCode = Math.floor(1000 + Math.random() * 9000);
    setForm({
      ...emptyForm,
      sku: `QNT-${randCode}`,
      barcode: `890${randCode}000112`,
    });
    setModalOpen(true);
  }

  function openEditModal(product: Product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      variant: product.variant,
      sku: product.sku,
      barcode: product.barcode,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
      iconKey: product.iconKey,
    });
    setModalOpen(true);
  }

  function handleSaveProduct(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.sku.trim() || !form.barcode.trim()) return;

    const parsedPrice = Math.max(0, Number(form.price) || 0);
    const parsedStock = Math.max(0, Math.floor(Number(form.stock) || 0));

    if (editingId) {
      setProducts((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: form.name.trim(),
                variant: form.variant.trim() || "Standard Edition",
                sku: form.sku.trim().toUpperCase(),
                barcode: form.barcode.trim(),
                category: form.category,
                price: parsedPrice,
                stock: parsedStock,
                iconKey: form.iconKey,
                image: productImageMap[form.iconKey],
              }
            : item
        )
      );
    } else {
      const newProduct: Product = {
        id: String(Date.now()),
        name: form.name.trim(),
        variant: form.variant.trim() || "Standard Edition",
        sku: form.sku.trim().toUpperCase(),
        barcode: form.barcode.trim(),
        category: form.category,
        price: parsedPrice,
        stock: parsedStock,
        sales: 0,
        iconKey: form.iconKey,
        image: productImageMap[form.iconKey],
      };
      setProducts((prev) => [newProduct, ...prev]);
    }

    setModalOpen(false);
  }

  function handleDeleteProduct(id: string) {
    setProducts((prev) => prev.filter((item) => item.id !== id));
  }

  function handleExportCsv() {
    const header = [
      "Name",
      "Variant",
      "SKU",
      "Barcode",
      "Category",
      "Price",
      "Stock",
      "Status",
    ];
    const rows = filteredProducts.map((p) => [
      `"${p.name.replace(/"/g, '""')}"`,
      `"${p.variant.replace(/"/g, '""')}"`,
      p.sku,
      p.barcode,
      p.category,
      p.price,
      p.stock,
      getProductStatus(p.stock),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "quantro-products.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Products
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Manage your catalog, barcodes, pricing, and inventory levels in real time.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50"
          >
            <Download size={15} />
            Export
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#18181b] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#27272a]"
          >
            <Plus size={16} />
            Add Product
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card, index) => {
          const Icon = card.icon;
          const sparkLinePath =
            "M2 37 C12 34, 18 22, 28 24 C38 26, 44 34, 54 25 C64 16, 72 24, 82 12 C88 6, 94 4, 98 3";
          const sparkAreaPath = `${sparkLinePath} L98 45 L2 45 Z`;
          const strokeColor = card.dark ? "#f59e0b" : "#ea8c3a";

          return (
            <div
              key={card.title}
              className={`group relative overflow-hidden rounded-2xl border p-5 transition hover:-translate-y-1 hover:shadow-md ${
                card.dark
                  ? "border-[#26262a] bg-[#17171a] text-white"
                  : "border-zinc-200/70 bg-[#fafafa] text-zinc-900 shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`rounded-xl p-2.5 ${
                    card.dark
                      ? "bg-amber-500/15 text-amber-400"
                      : "bg-amber-100/70 text-amber-500"
                  }`}
                >
                  <Icon size={19} />
                </div>

                <button
                  type="button"
                  aria-label={`${card.title} options`}
                  className={
                    card.dark
                      ? "text-zinc-400 hover:text-white"
                      : "text-zinc-400 hover:text-zinc-700"
                  }
                >
                  <MoreVertical size={18} />
                </button>
              </div>

              <div className="relative z-10 mt-5">
                <p
                  className={`text-xs ${
                    card.dark ? "text-zinc-400" : "text-zinc-500"
                  }`}
                >
                  {card.title}
                </p>

                <h2 className="mt-1 text-2xl font-bold tracking-tight">
                  {card.value}
                </h2>
              </div>

              <div className="relative z-10 mt-3 flex items-center gap-1.5">
                <TrendingUp size={13} className="text-emerald-500" />
                <span className="text-[11px] font-semibold text-emerald-500">
                  {card.trend}
                </span>
                <span className="text-[10px] text-zinc-400">
                  {card.subtext}
                </span>
              </div>

              <svg
                className="pointer-events-none absolute bottom-6 right-3 h-12 w-24"
                viewBox="0 0 100 45"
                fill="none"
              >
                <defs>
                  <linearGradient
                    id={`productSpark-${index}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor={strokeColor}
                      stopOpacity={card.dark ? 0.35 : 0.25}
                    />
                    <stop
                      offset="100%"
                      stopColor={strokeColor}
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <path
                  d={sparkAreaPath}
                  fill={`url(#productSpark-${index})`}
                />
                <path
                  d={sparkLinePath}
                  stroke={strokeColor}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          );
        })}
      </div>

      {/* Filters & Toolbar */}
      <div className="rounded-2xl border border-zinc-200/70 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-3.5 py-1.5 text-[11px] font-medium transition ${
                    active
                      ? "bg-[#18181b] text-white"
                      : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Search, Status Filter, View Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[210px] flex-1 sm:flex-initial">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, SKU or barcode..."
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 py-2 pl-9 pr-3 text-xs text-zinc-800 placeholder:text-zinc-400 outline-none transition focus:border-amber-500"
              />
            </div>

            <div className="relative flex items-center">
              <SlidersHorizontal
                size={13}
                className="pointer-events-none absolute left-3 text-zinc-400"
              />
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "All" | ProductStatus)
                }
                className="rounded-xl border border-zinc-200 bg-zinc-50/70 py-2 pl-8 pr-3 text-xs text-zinc-700 outline-none transition focus:border-amber-500"
              >
                <option value="All">All Status</option>
                <option value="In Stock">In Stock</option>
                <option value="Low Stock">Low Stock</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>
            </div>

            <div className="flex rounded-xl border border-zinc-200 bg-zinc-50 p-0.5">
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setViewMode("grid")}
                className={`rounded-lg p-1.5 transition ${
                  viewMode === "grid"
                    ? "bg-[#18181b] text-white"
                    : "text-zinc-500 hover:text-zinc-900"
                }`}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                aria-label="Table view"
                onClick={() => setViewMode("table")}
                className={`rounded-lg p-1.5 transition ${
                  viewMode === "table"
                    ? "bg-[#18181b] text-white"
                    : "text-zinc-500 hover:text-zinc-900"
                }`}
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Product Listing */}
      {filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 bg-[#fafafa] px-6 py-14 text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100/70 text-amber-600">
            <Package size={20} />
          </div>
          <h3 className="text-sm font-semibold text-zinc-900">
            No products found
          </h3>
          <p className="mt-1 text-xs text-zinc-500">
            Try adjusting your search query or clearing active filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSelectedCategory("All");
              setStatusFilter("All");
            }}
            className="mt-4 rounded-xl bg-[#18181b] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#27272a]"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === "table" ? (
        <div className="overflow-hidden rounded-2xl border border-zinc-200/70 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left">
              <thead>
                <tr className="border-b border-zinc-100 bg-[#fafafa] text-[11px] font-medium text-zinc-400">
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-4 py-3.5">SKU / Barcode</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Stock</th>
                  <th className="px-4 py-3.5">Sales</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredProducts.map((product) => {
                  const status = getProductStatus(product.stock);
                  const stockPercent = Math.min(100, (product.stock / 60) * 100);

                  return (
                    <tr
                      key={product.id}
                      className="transition hover:bg-zinc-50/70"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-10 w-10 shrink-0 rounded-xl bg-[#f5f5f7] object-cover ring-1 ring-zinc-200/70"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-zinc-900">
                              {product.name}
                            </p>
                            <p className="truncate text-[10px] text-zinc-400">
                              {product.variant}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 font-mono text-[11px]">
                        <p className="font-medium text-zinc-700">{product.sku}</p>
                        <p className="text-[10px] text-zinc-400">
                          {product.barcode}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="rounded-lg bg-zinc-100 px-2.5 py-1 text-[10px] font-medium text-zinc-600">
                          {product.category}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-xs font-semibold text-zinc-800">
                        GH₵{product.price.toLocaleString()}
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="w-24 space-y-1">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-medium text-zinc-700">
                              {product.stock} units
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                            <div
                              className={`h-full rounded-full ${
                                product.stock === 0
                                  ? "bg-rose-500"
                                  : product.stock <= 15
                                  ? "bg-amber-500"
                                  : "bg-[#18181b]"
                              }`}
                              style={{ width: `${stockPercent}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-xs text-zinc-600">
                        {product.sales.toLocaleString()}
                      </td>

                      <td className="px-4 py-3.5">
                        <StatusBadge status={status} />
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            aria-label={`Edit ${product.name}`}
                            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-800"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product.id)}
                            aria-label={`Delete ${product.name}`}
                            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => {
            const status = getProductStatus(product.stock);
            const stockPercent = Math.min(100, (product.stock / 60) * 100);

            return (
              <div
                key={product.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200/70 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  <div className="relative h-36 w-full overflow-hidden rounded-xl bg-[#f5f5f7]">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute right-2.5 top-2.5">
                      <StatusBadge status={status} />
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate text-sm font-semibold text-zinc-900">
                        {product.name}
                      </h3>
                      <span className="font-mono text-[10px] text-zinc-400">
                        {product.sku}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-zinc-500">
                      {product.variant}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-zinc-400">
                      Barcode: {product.barcode}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-3 border-t border-zinc-100 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg bg-zinc-100 px-2.5 py-1 text-[10px] font-medium text-zinc-600">
                      {product.category}
                    </span>
                    <span className="text-base font-bold text-zinc-900">
                      GH₵{product.price.toLocaleString()}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-zinc-500">
                      <span>Stock: {product.stock} units</span>
                      <span>{product.sales.toLocaleString()} sold</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                      <div
                        className={`h-full rounded-full ${
                          product.stock === 0
                            ? "bg-rose-500"
                            : product.stock <= 15
                            ? "bg-amber-500"
                            : "bg-[#18181b]"
                        }`}
                        style={{ width: `${stockPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      className="flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-[11px] font-medium text-zinc-700 transition hover:bg-zinc-50"
                    >
                      <Pencil size={12} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(product.id)}
                      className="flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-[11px] font-medium text-rose-600 transition hover:border-rose-200 hover:bg-rose-50"
                    >
                      <Trash2 size={12} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-zinc-900">
                  {editingId ? "Edit Product" : "Add New Product"}
                </h2>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  Update catalog item details, barcode, and inventory count.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-zinc-700">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Studio Wireless Earbuds"
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5 text-xs text-zinc-900 outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-zinc-700">
                  Variant / Subtitle
                </label>
                <input
                  type="text"
                  value={form.variant}
                  onChange={(e) => setForm({ ...form, variant: e.target.value })}
                  placeholder="e.g. Matte Black · USB-C"
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5 text-xs text-zinc-900 outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-700">
                    SKU
                  </label>
                  <input
                    type="text"
                    required
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    placeholder="QNT-1050"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5 font-mono text-xs text-zinc-900 outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-700">
                    Barcode
                  </label>
                  <input
                    type="text"
                    required
                    value={form.barcode}
                    onChange={(e) =>
                      setForm({ ...form, barcode: e.target.value })
                    }
                    placeholder="8901050000112"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5 font-mono text-xs text-zinc-900 outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-700">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as Category })
                    }
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-2.5 py-2.5 text-xs text-zinc-900 outline-none focus:border-amber-500"
                  >
                    {categories
                      .filter((c): c is Category => c !== "All")
                      .map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-700">
                    Price (GH₵)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="0.00"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3 py-2.5 text-xs text-zinc-900 outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-700">
                    Stock Qty
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    placeholder="0"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3 py-2.5 text-xs text-zinc-900 outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-zinc-700">
                  Product Icon
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {(Object.keys(productIconMap) as IconKey[]).map((key) => {
                    const ItemIcon = productIconMap[key];
                    const selected = form.iconKey === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setForm({ ...form, iconKey: key })}
                        className={`flex h-9 items-center justify-center rounded-xl border transition ${
                          selected
                            ? "border-[#18181b] bg-[#18181b] text-white"
                            : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100"
                        }`}
                      >
                        <ItemIcon size={15} />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-zinc-200 px-4 py-2.5 text-xs font-semibold text-zinc-600 transition hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#18181b] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#27272a]"
                >
                  {editingId ? "Save Changes" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
