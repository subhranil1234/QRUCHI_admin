"use client";

import { useState } from "react";
import Image from "next/image";
import { QRUCHI_BRAND } from "@/config/brand";
import { cn } from "@/lib/cn";

interface DishImageProps {
  src: string;
  alt: string;
  fallbackSrc?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  fill?: boolean;
  width?: number;
  height?: number;
}

export function DishImage({
  src,
  alt,
  fallbackSrc = QRUCHI_BRAND.fallbackFoodImage,
  sizes = "(max-width: 768px) 120px, 200px",
  priority = false,
  className,
  fill = true,
  width,
  height,
}: DishImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const candidate = src || fallbackSrc;
  const effectiveSrc = failedSrc === candidate ? fallbackSrc : candidate;

  const handleError = () => {
    if (effectiveSrc !== fallbackSrc) {
      setFailedSrc(candidate);
    }
  };

  if (effectiveSrc.startsWith("data:") || effectiveSrc.startsWith("blob:")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={effectiveSrc}
        alt={alt}
        onError={handleError}
        className={cn(
          fill ? "absolute inset-0 h-full w-full object-cover" : "object-cover",
          className
        )}
      />
    );
  }

  if (fill) {
    return (
      <Image
        src={effectiveSrc}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        onError={handleError}
        className={cn("object-cover", className)}
      />
    );
  }

  return (
    <Image
      src={effectiveSrc}
      alt={alt}
      width={width ?? 400}
      height={height ?? 400}
      sizes={sizes}
      priority={priority}
      onError={handleError}
      className={cn("object-cover", className)}
    />
  );
}
