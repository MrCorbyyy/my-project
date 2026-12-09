export type Category =
  | "Drugs"
  | "Groceries"
  | "Creams"
  | "Snacks"
  | "Perfumes";

export type ProductStatus = "In Stock" | "Low Stock" | "Out of Stock";

export type IconKey =
  | "pill"
  | "tablets"
  | "milk"
  | "honey"
  | "cream"
  | "lotion"
  | "cookie"
  | "granola"
  | "perfume"
  | "fragrance";

export interface Product {
  id: string;
  name: string;
  variant: string;
  sku: string;
  barcode: string;
  category: Category;
  price: number;
  stock: number;
  sales: number;
  taxable: boolean;
  iconKey: IconKey;
  image: string;
}

export const categories: ("All" | Category)[] = [
  "All",
  "Drugs",
  "Groceries",
  "Creams",
  "Snacks",
  "Perfumes",
];

export const initialProducts: Product[] = [
  {
    id: "1",
    name: "Paracetamol 500mg Capsules",
    variant: "Pain & Fever Relief · 24 Pack",
    sku: "PHM-1001",
    barcode: "8901001000112",
    category: "Drugs",
    price: 25,
    stock: 84,
    sales: 1420,
    taxable: false,
    iconKey: "pill",
    image:
      "https://images.unsplash.com/photo-1549477881-1a8180c72ac8?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "2",
    name: "Vitamin C 1000mg Tablets",
    variant: "Immune Support · 60 Tablets",
    sku: "PHM-1045",
    barcode: "8901045000228",
    category: "Drugs",
    price: 65,
    stock: 14,
    sales: 980,
    taxable: false,
    iconKey: "tablets",
    image:
      "https://images.unsplash.com/photo-1611779013424-1ec1aaf87be7?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "3",
    name: "Fresh Whole Milk",
    variant: "Chilled Glass Bottle · 1 Litre",
    sku: "GRC-2010",
    barcode: "8902010000334",
    category: "Groceries",
    price: 32,
    stock: 42,
    sales: 764,
    taxable: true,
    iconKey: "milk",
    image:
      "https://images.unsplash.com/photo-1557688664-4f5d04cd34ad?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "4",
    name: "Pure Raw Honey",
    variant: "Natural Blossom · 500g Jar",
    sku: "GRC-2048",
    barcode: "8902048000440",
    category: "Groceries",
    price: 85,
    stock: 28,
    sales: 512,
    taxable: true,
    iconKey: "honey",
    image:
      "https://images.unsplash.com/photo-1568657704598-602700bd9694?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "5",
    name: "Shea Moisture Body Cream",
    variant: "Deep Hydration · 250ml Jar",
    sku: "CRM-3012",
    barcode: "8903012000556",
    category: "Creams",
    price: 95,
    stock: 31,
    sales: 615,
    taxable: true,
    iconKey: "cream",
    image:
      "https://images.unsplash.com/photo-1552046122-03184de85e08?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "6",
    name: "Daily Hydrating Skin Lotion",
    variant: "Sensitive Skin · 200ml",
    sku: "CRM-3074",
    barcode: "8903074000662",
    category: "Creams",
    price: 110,
    stock: 9,
    sales: 430,
    taxable: true,
    iconKey: "lotion",
    image:
      "https://images.unsplash.com/photo-1793539267230-fb7484cb5806?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "7",
    name: "Chocolate Chip Cookies",
    variant: "Baked Crisp Pack · 180g",
    sku: "SNK-4015",
    barcode: "8904015000778",
    category: "Snacks",
    price: 22,
    stock: 56,
    sales: 890,
    taxable: true,
    iconKey: "cookie",
    image:
      "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "8",
    name: "Roasted Nut Granola Mix",
    variant: "Almond & Oat · 250g",
    sku: "SNK-4062",
    barcode: "8904062000884",
    category: "Snacks",
    price: 45,
    stock: 0,
    sales: 310,
    taxable: true,
    iconKey: "granola",
    image:
      "https://images.unsplash.com/photo-1560910615-9eaa2e704e63?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "9",
    name: "Citrus Eau Fraiche Perfume",
    variant: "Fresh Woody · 100ml EDP",
    sku: "PRF-5011",
    barcode: "8905011000990",
    category: "Perfumes",
    price: 420,
    stock: 18,
    sales: 274,
    taxable: true,
    iconKey: "perfume",
    image:
      "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "10",
    name: "Amber Rose Luxury Parfum",
    variant: "Long-Lasting · 75ml Bottle",
    sku: "PRF-5088",
    barcode: "8905088001010",
    category: "Perfumes",
    price: 520,
    stock: 11,
    sales: 198,
    taxable: true,
    iconKey: "fragrance",
    image:
      "https://images.unsplash.com/photo-1672848700906-2b8ca62639e4?auto=format&fit=crop&w=600&q=80",
  },
];

export function getProductStatus(stock: number): ProductStatus {
  if (stock === 0) return "Out of Stock";
  if (stock <= 15) return "Low Stock";
  return "In Stock";
}
