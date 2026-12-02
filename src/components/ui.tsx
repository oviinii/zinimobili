import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "volt";
  size?: "sm" | "md" | "lg";
}) {
  return (
    <button
      className={cn(
        "focus-volt inline-flex items-center justify-center gap-2 rounded-control font-semibold transition-all duration-200 ease-smooth active:scale-[.98] disabled:pointer-events-none disabled:opacity-50",
        size === "sm" && "h-9 px-3 text-sm",
        size === "md" && "h-11 px-4 text-sm",
        size === "lg" && "h-12 px-6 text-[15px]",
        variant === "primary" && "bg-brand text-white hover:bg-brand-press",
        variant === "volt" && "bg-volt text-brand hover:brightness-95",
        variant === "secondary" && "border border-separator bg-surface text-label hover:bg-surface-2",
        variant === "ghost" && "text-label-2 hover:bg-fill hover:text-label",
        variant === "danger" && "bg-red-600 text-white hover:bg-red-700",
        className,
      )}
      {...props}
    />
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "focus-volt h-11 w-full rounded-control border border-separator bg-surface px-3.5 text-label placeholder:text-label-3 transition-colors hover:border-label-3",
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "focus-volt w-full rounded-control border border-separator bg-surface px-3.5 py-3 text-label placeholder:text-label-3 transition-colors hover:border-label-3",
        className,
      )}
      {...props}
    />
  );
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "focus-volt h-11 w-full rounded-control border border-separator bg-surface px-3 text-label transition-colors hover:border-label-3",
        className,
      )}
      {...props}
    />
  );
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-semibold text-label-2">{label}</span>
      {children}
      {error ? (
        <span role="alert" className="mt-1 block text-xs font-medium text-red-600">
          {error}
        </span>
      ) : hint ? (
        <span className="mt-1 block text-xs text-label-3">{hint}</span>
      ) : null}
    </label>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "volt" | "green" | "amber" | "red";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
        tone === "neutral" && "bg-fill text-label-2",
        tone === "volt" && "bg-volt text-brand",
        tone === "green" && "bg-emerald-100 text-emerald-800",
        tone === "amber" && "bg-amber-100 text-amber-800",
        tone === "red" && "bg-red-100 text-red-700",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-group border border-dashed border-separator bg-surface px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-[14px] bg-brand text-xl font-bold text-volt">Z</div>
      <h3 className="text-lg font-semibold text-label">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-label-2">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function Alert({ children, tone = "error" }: { children: ReactNode; tone?: "error" | "success" }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-control px-3.5 py-2.5 text-sm font-medium",
        tone === "error" && "bg-red-50 text-red-700",
        tone === "success" && "bg-emerald-50 text-emerald-800",
      )}
    >
      {children}
    </div>
  );
}
