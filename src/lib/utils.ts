import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: number, currency = "USD") {
  const n = Number(price);
  if (!Number.isFinite(n)) return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(0);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(n)
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date))
}
