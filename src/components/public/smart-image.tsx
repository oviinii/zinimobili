"use client";

import { useEffect, useState } from "react";

/** Imagem com fallback local; roda no cliente para poder tratar onError. */
export function SmartImage({
  src,
  alt,
  className,
  loading = "lazy",
}: {
  src: string;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
}) {
  const [current, setCurrent] = useState(src || "/images/placeholder.svg");

  // Ao navegar entre imóveis, o App Router pode reutilizar o componente.
  useEffect(() => {
    setCurrent(src || "/images/placeholder.svg");
  }, [src]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={current}
      alt={alt}
      loading={loading}
      className={className}
      onError={() => {
        if (current !== "/images/placeholder.svg") setCurrent("/images/placeholder.svg");
      }}
    />
  );
}
