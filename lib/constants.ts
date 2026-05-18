import type { ServiceType } from "@/types";

export const SERVICE_TYPES = ["Service 1", "Service 2", "Service 3"] as const satisfies readonly ServiceType[];
export const DEFAULT_MONTHLY_QUOTA = 10;
export const TOTAL_PROVIDERS_PER_LEAD = 3;

export const MANDATORY_PROVIDER_NAMES: Record<ServiceType, string[]> = {
  "Service 1": ["Provider 1"],
  "Service 2": ["Provider 5"],
  "Service 3": ["Provider 1", "Provider 4"]
};

export const ROUND_ROBIN_PROVIDER_NAMES: Record<ServiceType, string[]> = {
  "Service 1": ["Provider 2", "Provider 3", "Provider 4"],
  "Service 2": ["Provider 6", "Provider 7", "Provider 8"],
  "Service 3": ["Provider 2", "Provider 3", "Provider 5", "Provider 6", "Provider 7", "Provider 8"]
};

export const PROVIDER_SEED: Array<{ name: string; services: ServiceType[]; monthlyQuota: number }> = [
  { name: "Provider 1", services: ["Service 1", "Service 3"], monthlyQuota: DEFAULT_MONTHLY_QUOTA },
  { name: "Provider 2", services: ["Service 1", "Service 3"], monthlyQuota: DEFAULT_MONTHLY_QUOTA },
  { name: "Provider 3", services: ["Service 1", "Service 3"], monthlyQuota: DEFAULT_MONTHLY_QUOTA },
  { name: "Provider 4", services: ["Service 1", "Service 3"], monthlyQuota: DEFAULT_MONTHLY_QUOTA },
  { name: "Provider 5", services: ["Service 2", "Service 3"], monthlyQuota: DEFAULT_MONTHLY_QUOTA },
  { name: "Provider 6", services: ["Service 2", "Service 3"], monthlyQuota: DEFAULT_MONTHLY_QUOTA },
  { name: "Provider 7", services: ["Service 2", "Service 3"], monthlyQuota: DEFAULT_MONTHLY_QUOTA },
  { name: "Provider 8", services: ["Service 2", "Service 3"], monthlyQuota: DEFAULT_MONTHLY_QUOTA }
];
