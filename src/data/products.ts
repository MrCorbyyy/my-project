export type Category =
  | "Electronics"
  | "Fashion"
  | "Home & Living"
  | "Beauty"
  | "Accessories";

export type ProductStatus = "In Stock" | "Low Stock" | "Out of Stock";

export type IconKey =
  | "headphones"
  | "watch"
  | "shoes"
  | "glasses"
  | "laptop"
  | "speaker"
  | "camera"
  | "bag"
  | "beauty"
  | "lamp";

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
  iconKey: IconKey;
  image: string;
}

export const categories: ("All" | Category)[] = [
  "All",
  "Electronics",
  "Fashion",
  "Home & Living",
  "Beauty",
  "Accessories",
];

export const initialProducts: Product[] = [
  {
    id: "1",
    name: "Wireless Headphones",
    variant: "Matte Black · Noise Cancelling",
    sku: "QNT-1042",
    barcode: "8901042000112",
    category: "Electronics",
    price: 380,
    stock: 64,
    sales: 1245,
    iconKey: "headphones",
    image: "/products/headphones.jpg",
  },
  {
    id: "2",
    name: "Smart Watch Series 5",
    variant: "44mm · Graphite Aluminum",
    sku: "QNT-1089",
    barcode: "8901089000228",
    category: "Electronics",
    price: 620,
    stock: 12,
    sales: 980,
    iconKey: "watch",
    image: "/products/watch.jpg",
  },
  {
    id: "3",
    name: "Running Shoes Pro",
    variant: "Cloud Knit · Size 42",
    sku: "QNT-2014",
    barcode: "8902014000334",
    category: "Fashion",
    price: 450,
    stock: 38,
    sales: 764,
    iconKey: "shoes",
    image: "/products/shoes.jpg",
  },
  {
    id: "4",
    name: "Polarized Sunglasses",
    variant: "Tortoise Shell Frame",
    sku: "QNT-3021",
    barcode: "8903021000440",
    category: "Accessories",
    price: 195,
    stock: 0,
    sales: 620,
    iconKey: "glasses",
    image: "/products/glasses.jpg",
  },
  {
    id: "5",
    name: "Portable Bluetooth Speaker",
    variant: "360 Audio · Charcoal",
    sku: "QNT-1120",
    barcode: "8901120000556",
    category: "Electronics",
    price: 290,
    stock: 27,
    sales: 512,
    iconKey: "speaker",
    image: "/products/speaker.jpg",
  },
  {
    id: "6",
    name: "Minimalist Desk Lamp",
    variant: "Warm LED · Brushed Brass",
    sku: "QNT-4018",
    barcode: "8904018000662",
    category: "Home & Living",
    price: 240,
    stock: 9,
    sales: 418,
    iconKey: "lamp",
    image: "/products/lamp.jpg",
  },
  {
    id: "7",
    name: "Leather Tote Bag",
    variant: "Saddle Brown · Full Grain",
    sku: "QNT-2095",
    barcode: "8902095000778",
    category: "Fashion",
    price: 540,
    stock: 19,
    sales: 345,
    iconKey: "bag",
    image: "/products/bag.jpg",
  },
  {
    id: "8",
    name: "Botanical Hydrating Serum",
    variant: "50ml · Glass Dropper",
    sku: "QNT-5011",
    barcode: "8905011000884",
    category: "Beauty",
    price: 165,
    stock: 0,
    sales: 289,
    iconKey: "beauty",
    image: "/products/beauty.jpg",
  },
];

export function getProductStatus(stock: number): ProductStatus {
  if (stock === 0) return "Out of Stock";
  if (stock <= 15) return "Low Stock";
  return "In Stock";
}

