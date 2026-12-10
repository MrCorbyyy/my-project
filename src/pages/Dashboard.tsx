import { useMemo, useState, type ElementType } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Wallet,
  ShoppingCart,
  Users,
  TrendingUp,
  MoreVertical,
  Plus,
  ArrowUpRight,
  Package,
  MapPin,
  ClipboardList,
  ChevronDown,
} from "lucide-react";
import type { Category, Product } from "../data/products";
import ProductImage from "../components/ProductImage";

export interface RecentOrder {
  name: string;
  id: string;
  amount: string;
  status: "Completed" | "Processing" | "Pending";
  initials: string;
  color: string;
}

const revenueData = [
  { day: "01 Dec", revenue: 1200, orders: 42 },
  { day: "05 Dec", revenue: 3800, orders: 118 },
  { day: "10 Dec", revenue: 2900, orders: 94 },
  { day: "15 Dec", revenue: 6200, orders: 185 },
  { day: "20 Dec", revenue: 5100, orders: 152 },
  { day: "25 Dec", revenue: 6800, orders: 210 },
  { day: "30 Dec", revenue: 5900, orders: 176 },
  { day: "31 Dec", revenue: 8500, orders: 248 },
];

const categoryColors: Record<Category, string> = {
  Drugs: "#f59e0b",
  Creams: "#fbbf24",
  Perfumes: "#18181b",
  Groceries: "#a1a1aa",
  Snacks: "#e4e4e7",
};

const orderedCategories: Category[] = [
  "Perfumes",
  "Creams",
  "Drugs",
  "Groceries",
  "Snacks",
];

function SectionTitle({
  icon: Icon,
  title,
  action,
  onAction,
}: {
  icon: ElementType;
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="mb-5 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Icon size={17} className="text-slate-700" />
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      </div>

      {action && (
        <button
          type="button"
          onClick={onAction}
          className="flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-amber-600"
        >
          {action}
          <ArrowUpRight size={13} />
        </button>
      )}
    </div>
  );
}

interface DashboardProps {
  products: Product[];
  recentOrders: RecentOrder[];
  onNavigate?: (page: string) => void;
}

const dateRangeOptions = [
  "This month",
  "Last month",
  "Last 7 days",
  "This year",
] as const;

type DateRange = (typeof dateRangeOptions)[number];

const yearlyRevenueData = [
  { day: "Jan", revenue: 14500, orders: 420 },
  { day: "Feb", revenue: 13200, orders: 398 },
  { day: "Mar", revenue: 16800, orders: 455 },
  { day: "Apr", revenue: 15400, orders: 438 },
  { day: "May", revenue: 17900, orders: 482 },
  { day: "Jun", revenue: 19300, orders: 521 },
  { day: "Jul", revenue: 21100, orders: 564 },
  { day: "Aug", revenue: 19800, orders: 538 },
  { day: "Sep", revenue: 22400, orders: 592 },
  { day: "Oct", revenue: 23600, orders: 615 },
  { day: "Nov", revenue: 24800, orders: 648 },
  { day: "Dec", revenue: 27200, orders: 704 },
];

function DateRangeSelect({
  value,
  onChange,
}: {
  value: DateRange;
  onChange: (value: DateRange) => void;
}) {
  return (
    <div className="relative">
      <select
        aria-label="Dashboard date range"
        value={value}
        onChange={(event) => onChange(event.target.value as DateRange)}
        className="appearance-none rounded-full border border-slate-200 bg-white py-2 pl-3 pr-8 text-[11px] text-slate-600 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
      >
        {dateRangeOptions.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <ChevronDown
        size={13}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
      />
    </div>
  );
}

export default function Dashboard({
  products,
  recentOrders,
  onNavigate,
}: DashboardProps) {
  const [chartMetric, setChartMetric] = useState<"revenue" | "orders">(
    "revenue"
  );
  const [dateRange, setDateRange] = useState<DateRange>("This month");

  const totalRevenue = useMemo(
    () => products.reduce((sum, p) => sum + p.price * p.sales, 0),
    [products]
  );

  const totalUnitsSold = useMemo(
    () => products.reduce((sum, p) => sum + p.sales, 0),
    [products]
  );

  const lowStockCount = useMemo(
    () => products.filter((p) => p.stock <= 15).length,
    [products]
  );

  const categoryData = useMemo(() => {
    const totals = new Map<Category, number>();
    for (const cat of orderedCategories) {
      totals.set(cat, 0);
    }
    for (const p of products) {
      totals.set(p.category, (totals.get(p.category) ?? 0) + p.price * p.sales);
    }

    const grandTotal = Array.from(totals.values()).reduce((a, b) => a + b, 0);

    return orderedCategories.map((cat) => {
      const catRevenue = totals.get(cat) ?? 0;
      const pct = grandTotal > 0 ? Math.round((catRevenue / grandTotal) * 100) : 0;
      return {
        name: cat,
        value: pct,
        revenue: catRevenue,
        color: categoryColors[cat],
      };
    });
  }, [products]);

  const topSellingProducts = useMemo(
    () => [...products].sort((a, b) => b.sales - a.sales).slice(0, 4),
    [products]
  );

  const stats = [
    {
      title: "Total Revenue",
      value: `GH₵${totalRevenue.toLocaleString()}`,
      change: "+12.5%",
      description: "across all categories",
      icon: Wallet,
      dark: true,
    },
    {
      title: "Units Sold",
      value: totalUnitsSold.toLocaleString(),
      change: "+8.4%",
      description: "across catalog",
      icon: ShoppingCart,
    },
    {
      title: "Active Products",
      value: products.length.toString(),
      change: `${lowStockCount} low/out`,
      description: "in pharmacy store",
      icon: Users,
    },
    {
      title: "Conversion Rate",
      value: "3.6%",
      change: "+0.8%",
      description: "from last month",
      icon: TrendingUp,
    },
  ];

  const periodSalesScale =
    dateRange === "Last month"
      ? 0.82
      : dateRange === "Last 7 days"
      ? 0.24
      : dateRange === "This year"
      ? 11.2
      : 1;

  const revenueChartData = useMemo(() => {
    if (dateRange === "Last 7 days") return revenueData.slice(-3);
    if (dateRange === "Last month") {
      return revenueData.map((item) => ({
        ...item,
        revenue: Math.round(item.revenue * 0.82),
        orders: Math.round(item.orders * 0.84),
      }));
    }
    if (dateRange === "This year") return yearlyRevenueData;
    return revenueData;
  }, [dateRange]);

  const compactSalesTotal =
    totalRevenue * periodSalesScale >= 1000
      ? `GH₵${(totalRevenue * periodSalesScale / 1000).toFixed(1)}k`
      : `GH₵${(totalRevenue * periodSalesScale).toLocaleString()}`;

  const dateRangeSubtitle =
    dateRange === "This month"
      ? "Total revenue and orders from 01 Dec - 31 Dec 2026"
      : dateRange === "Last month"
      ? "Total revenue and orders from 01 Nov - 30 Nov 2026"
      : dateRange === "Last 7 days"
      ? "Total revenue and orders from 25 Dec - 31 Dec 2026"
      : "Total revenue and orders for Jan - Dec 2026";

  return (
    <div className="space-y-5">
      
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Sales Dashboard
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Track your pharmacy performance across drugs, groceries, creams, snacks, and perfumes.
          </p>
        </div>
      </div>

    
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          const sparkLinePath =
            "M2 37 C12 34, 18 22, 28 24 C38 26, 44 34, 54 25 C64 16, 72 24, 82 12 C88 6, 94 4, 98 3";
          const sparkAreaPath = `${sparkLinePath} L98 45 L2 45 Z`;
          const strokeColor = stat.dark ? "#f59e0b" : "#ea8c3a";

          return (
            <div
              key={stat.title}
              className={`group relative overflow-hidden rounded-2xl border p-5 transition hover:-translate-y-1 hover:shadow-md ${
                stat.dark
                  ? "border-[#26262a] bg-[#17171a] text-white"
                  : "border-zinc-200/70 bg-[#fafafa] text-zinc-900 shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`rounded-xl p-2.5 ${
                    stat.dark
                      ? "bg-amber-500/15 text-amber-400"
                      : "bg-amber-100/70 text-amber-500"
                  }`}
                >
                  <Icon size={19} />
                </div>

                <button
                  type="button"
                  aria-label={`${stat.title} options`}
                  className={
                    stat.dark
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
                    stat.dark ? "text-zinc-400" : "text-zinc-500"
                  }`}
                >
                  {stat.title}
                </p>

                <h2 className="mt-1 text-2xl font-bold tracking-tight">
                  {stat.value}
                </h2>
              </div>

              <div className="relative z-10 mt-3 flex items-center gap-1.5">
                <TrendingUp size={13} className="text-emerald-500" />
                <span className="text-[11px] font-semibold text-emerald-500">
                  {stat.change}
                </span>
                <span className="text-[10px] text-zinc-400">
                  {stat.description}
                </span>
              </div>

              <svg
                className="pointer-events-none absolute bottom-6 right-3 h-12 w-24"
                viewBox="0 0 100 45"
                fill="none"
              >
                <defs>
                  <linearGradient
                    id={`cardSparkGradient-${index}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor={strokeColor}
                      stopOpacity={stat.dark ? 0.35 : 0.25}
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
                  fill={`url(#cardSparkGradient-${index})`}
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

      {/* Revenue Chart and Category Chart */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.55fr_1fr]">
        {/* Revenue Overview */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SectionTitle icon={TrendingUp} title="Revenue Overview" />

            <div className="flex items-center gap-2">
              <div className="flex rounded-full bg-zinc-100 p-1">
                <button
                  type="button"
                  onClick={() => setChartMetric("revenue")}
                  className={`rounded-full px-4 py-1.5 text-[11px] font-semibold transition ${
                    chartMetric === "revenue"
                      ? "bg-[#18181b] text-white"
                      : "text-zinc-500 hover:text-zinc-900"
                  }`}
                >
                  Revenue
                </button>
                <button
                  type="button"
                  onClick={() => setChartMetric("orders")}
                  className={`rounded-full px-4 py-1.5 text-[11px] font-semibold transition ${
                    chartMetric === "orders"
                      ? "bg-[#18181b] text-white"
                      : "text-zinc-500 hover:text-zinc-900"
                  }`}
                >
                  Orders
                </button>
              </div>

              <DateRangeSelect
                value={dateRange}
                onChange={setDateRange}
              />
            </div>
          </div>

          <p className="-mt-3 mb-4 text-[10px] text-slate-400">
            {dateRangeSubtitle}
          </p>

          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={revenueChartData}
                margin={{ top: 20, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="revenueGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f1f5f9"
                />

                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 10, fill: "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tick={{ fontSize: 10, fill: "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) =>
                    chartMetric === "revenue" ? `₵${value / 1000}k` : `${value}`
                  }
                />

                <Tooltip
                  formatter={(value) => [
                    chartMetric === "revenue"
                      ? `GH₵${Number(value).toLocaleString()}`
                      : `${Number(value).toLocaleString()} orders`,
                    chartMetric === "revenue" ? "Revenue" : "Orders",
                  ]}
                  contentStyle={{
                    borderRadius: "10px",
                    border: "none",
                    backgroundColor: "#18181b",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                  itemStyle={{ color: "#fff" }}
                  labelStyle={{ color: "#a1a1aa" }}
                />

                <Area
                  type="monotone"
                  dataKey={chartMetric}
                  stroke="#e59e1b"
                  strokeWidth={2.5}
                  fill="url(#revenueGradient)"
                  activeDot={{
                    r: 5,
                    fill: "#e59e1b",
                    stroke: "#fff",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <SectionTitle icon={ShoppingCart} title="Sales by Category" />

            <div className="mb-5">
              <DateRangeSelect value={dateRange} onChange={setDateRange} />
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-5 sm:flex-row">
            <div className="relative h-[170px] w-[170px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={76}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {categoryData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value}%`, "Share"]} />
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-bold text-slate-900">
                  {compactSalesTotal}
                </span>
                <span className="text-[10px] text-slate-400">Total Sales</span>
              </div>
            </div>

            <div className="w-full space-y-3">
              {categoryData.map((category) => (
                <div
                  key={category.name}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="text-slate-600">{category.name}</span>
                  </div>
                  <span className="font-medium text-slate-700">
                    {category.value}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-[1.25fr_1fr_0.95fr]">
      
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <SectionTitle
            icon={Package}
            title="Top Selling Products"
            action="View All"
            onAction={() => onNavigate?.("Products")}
          />

          <div className="grid grid-cols-[minmax(0,1fr)_52px_85px_52px] gap-2 border-b border-slate-100 pb-3 text-[10px] text-slate-400">
            <span>Product</span>
            <span>Sold</span>
            <span>Revenue</span>
            <span>Stock</span>
          </div>

          <div className="divide-y divide-slate-50">
            {topSellingProducts.map((product) => {
              const itemRevenue = product.price * product.sales;

              return (
                <div
                  key={product.id}
                  className="grid grid-cols-[minmax(0,1fr)_52px_85px_52px] items-center gap-2 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-zinc-100 p-0.5">
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        iconKey={product.iconKey}
                        iconSize={14}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <span className="truncate text-[11px] font-medium text-slate-700">
                      {product.name}
                    </span>
                  </div>

                  <span className="text-[10px] tabular-nums text-slate-600">
                    {product.sales.toLocaleString()}
                  </span>

                  <span className="text-[10px] font-medium tabular-nums text-slate-700">
                    GH₵{itemRevenue.toLocaleString()}
                  </span>

                  <span
                    className={`text-[10px] font-semibold tabular-nums ${
                      product.stock === 0
                        ? "text-rose-600"
                        : product.stock <= 15
                        ? "text-amber-600"
                        : "text-emerald-600"
                    }`}
                  >
                    {product.stock} left
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <SectionTitle
            icon={ClipboardList}
            title="Recent Orders"
            action="View All"
            onAction={() => onNavigate?.("POS Checkout")}
          />

          <div className="space-y-4">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between gap-2"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${order.color}`}
                  >
                    {order.initials}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-slate-800">
                      {order.name}
                    </p>
                    <p className="font-mono text-[10px] text-slate-400">
                      {order.id}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="mb-1 text-xs font-medium text-slate-800">
                    {order.amount}
                  </p>

                  <span
                    className={`rounded-full px-2 py-1 text-[9px] font-medium ${
                      order.status === "Completed"
                        ? "bg-emerald-50 text-emerald-600"
                        : order.status === "Processing"
                        ? "bg-blue-50 text-blue-600"
                        : "bg-orange-50 text-orange-600"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm lg:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between">
            <SectionTitle icon={MapPin} title="Customers by Location" />

            <div className="mb-5">
              <DateRangeSelect value={dateRange} onChange={setDateRange} />
            </div>
          </div>

          <div className="relative flex h-[190px] items-center justify-center overflow-hidden rounded-xl bg-slate-50/70">
            <svg viewBox="0 0 420 220" className="h-full w-full" fill="none">
              <path
                d="M38 45 L90 25 L145 36 L171 62 L151 88 L124 94 L115 125 L90 148 L67 120 L51 86 Z"
                fill="#cbd5e1"
                opacity=".7"
              />
              <path
                d="M157 120 L187 116 L205 138 L199 178 L180 204 L163 171 L150 145 Z"
                fill="#cbd5e1"
                opacity=".7"
              />
              <path
                d="M225 36 L280 20 L343 34 L375 70 L344 96 L305 87 L286 113 L257 92 L232 70 Z"
                fill="#cbd5e1"
                opacity=".7"
              />
              <path
                d="M285 110 L312 116 L323 157 L304 181 L282 151 Z"
                fill="#cbd5e1"
                opacity=".7"
              />
              <path
                d="M349 160 L379 158 L390 177 L362 184 Z"
                fill="#cbd5e1"
                opacity=".7"
              />

              <circle cx="105" cy="82" r="13" fill="#f59e0b" opacity=".2" />
              <circle cx="105" cy="82" r="6" fill="#f59e0b" />
              <circle cx="290" cy="65" r="10" fill="#a1a1aa" opacity=".25" />
              <circle cx="290" cy="65" r="4" fill="#a1a1aa" />
              <circle cx="185" cy="145" r="9" fill="#a1a1aa" opacity=".25" />
              <circle cx="185" cy="145" r="4" fill="#a1a1aa" />
            </svg>

            <div className="absolute bottom-5 left-5 rounded-xl bg-[#18181b] px-4 py-2.5 text-white shadow-lg">
              <p className="text-[10px] text-zinc-400">Top location</p>
              <p className="text-xs font-semibold">Accra, Ghana</p>
              <p className="text-[10px] text-zinc-300">1,245 customers</p>
            </div>
          </div>

          <div className="mt-3 flex justify-between text-[10px] text-slate-500">
            <span>Accra</span>
            <span>Kumasi</span>
            <span>Takoradi</span>
          </div>
        </div>
      </div>
    </div>
  );
}
