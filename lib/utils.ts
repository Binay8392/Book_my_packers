import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function normalizePhone(phone: string) {
  return phone.replace(/\D/g, "");
}

export function toShortId(value: string) {
  return value.slice(-6).toUpperCase();
}

export function parseProviderOrder(name: string) {
  const match = name.match(/(\d+)$/);
  return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
}

export function sleep(milliseconds: number) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}
