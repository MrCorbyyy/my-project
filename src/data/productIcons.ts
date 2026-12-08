import type { ElementType } from "react";
import {
  Headphones,
  Watch,
  Footprints,
  Glasses,
  Laptop,
  Speaker,
  Camera,
  ShoppingBag,
  Sparkles,
  Lamp,
} from "lucide-react";
import type { IconKey } from "./products";

export const productIconMap: Record<IconKey, ElementType> = {
  headphones: Headphones,
  watch: Watch,
  shoes: Footprints,
  glasses: Glasses,
  laptop: Laptop,
  speaker: Speaker,
  camera: Camera,
  bag: ShoppingBag,
  beauty: Sparkles,
  lamp: Lamp,
};

export const productImageMap: Record<IconKey, string> = {
  headphones: "/products/headphones.jpg",
  watch: "/products/watch.jpg",
  shoes: "/products/shoes.jpg",
  glasses: "/products/glasses.jpg",
  laptop: "/products/laptop.jpg",
  speaker: "/products/speaker.jpg",
  camera: "/products/camera.jpg",
  bag: "/products/bag.jpg",
  beauty: "/products/beauty.jpg",
  lamp: "/products/lamp.jpg",
};

