import type { ElementType } from "react";
import {
  Pill,
  Tablets,
  Milk,
  ShoppingBasket,
  Droplets,
  Sparkles,
  Cookie,
  Nut,
  SprayCan,
  Gem,
} from "lucide-react";
import type { IconKey } from "./products";

export const productIconMap: Record<IconKey, ElementType> = {
  pill: Pill,
  tablets: Tablets,
  milk: Milk,
  honey: ShoppingBasket,
  cream: Droplets,
  lotion: Sparkles,
  cookie: Cookie,
  granola: Nut,
  perfume: SprayCan,
  fragrance: Gem,
};

export const productImageMap: Record<IconKey, string> = {
  pill: "https://images.unsplash.com/photo-1549477881-1a8180c72ac8?auto=format&fit=crop&w=600&q=80",
  tablets:
    "https://images.unsplash.com/photo-1611779013424-1ec1aaf87be7?auto=format&fit=crop&w=600&q=80",
  milk: "https://images.unsplash.com/photo-1557688664-4f5d04cd34ad?auto=format&fit=crop&w=600&q=80",
  honey:
    "https://images.unsplash.com/photo-1568657704598-602700bd9694?auto=format&fit=crop&w=600&q=80",
  cream:
    "https://images.unsplash.com/photo-1552046122-03184de85e08?auto=format&fit=crop&w=600&q=80",
  lotion:
    "https://images.unsplash.com/photo-1793539267230-fb7484cb5806?auto=format&fit=crop&w=600&q=80",
  cookie:
    "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=600&q=80",
  granola:
    "https://images.unsplash.com/photo-1560910615-9eaa2e704e63?auto=format&fit=crop&w=600&q=80",
  perfume:
    "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80",
  fragrance:
    "https://images.unsplash.com/photo-1672848700906-2b8ca62639e4?auto=format&fit=crop&w=600&q=80",
};
