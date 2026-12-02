import type { CSSProperties } from "react";
import type { Agency } from "@prisma/client";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function brandStyle(agency?: Pick<Agency, "primary" | "accent"> | null): CSSProperties {
  return {
    "--brand": agency?.primary ?? "#08080D",
    "--brand-press": "#000000",
    "--brand-tint": hexToRgba(agency?.primary ?? "#08080D", 0.1),
    "--volt": agency?.accent ?? "#D4FF3F",
    "--volt-soft": hexToRgba(agency?.accent ?? "#D4FF3F", 0.16),
  } as CSSProperties;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function Monogram({ label = "Z", size = 36, className }: { label?: string; size?: number; className?: string }) {
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center rounded-[10px] bg-brand font-bold text-volt", className)}
      style={{ width: size, height: size, fontSize: size * 0.48 }}
      aria-hidden
    >
      {label.slice(0, 2).toUpperCase()}
    </span>
  );
}

export function AgencyBrand({
  agency,
  href,
  compact = false,
}: {
  agency: Agency;
  href?: string;
  compact?: boolean;
}) {
  const content = (
    <span className="inline-flex items-center gap-2.5">
      {agency.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={agency.logoUrl} alt="" className="h-9 w-auto max-w-[150px] object-contain" />
      ) : (
        <Monogram label={agency.name} />
      )}
      <span className="leading-tight">
        <span className="block text-[15px] font-bold tracking-tight text-label">{agency.name}</span>
        {!compact && agency.tagline ? <span className="block text-[11px] text-label-3">{agency.tagline}</span> : null}
      </span>
    </span>
  );

  return href ? (
    <Link href={href} className="focus-volt inline-flex rounded-control" aria-label={agency.name}>
      {content}
    </Link>
  ) : (
    content
  );
}
