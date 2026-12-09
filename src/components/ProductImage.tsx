import { useState } from "react";
import type { IconKey } from "../data/products";
import { productIconMap } from "../data/productIcons";

interface ProductImageProps {
  src: string;
  alt: string;
  iconKey: IconKey;
  className?: string;
  iconSize?: number;
}

/**
 * Renders a product photo with no-referrer loading and a graceful icon fallback.
 */
export default function ProductImage({
  src,
  alt,
  iconKey,
  className = "h-full w-full object-contain",
  iconSize = 24,
}: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const Icon = productIconMap[iconKey];

  if (!src || failedSrc === src) {
    return (
      <div className="flex h-full w-full items-center justify-center text-zinc-400">
        <Icon size={iconSize} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
}

