export type ServiceType = "Service 1" | "Service 2" | "Service 3";

export interface LeadInput {
  customerName: string;
  phone: string;
  city: string;
  serviceType: ServiceType;
  description: string;
}

export interface LeadListItem {
  id: string;
  shortId: string;
  customerName: string;
  phone: string;
  city: string;
  serviceType: ServiceType;
  description: string;
  assignedProviderNames: string[];
  createdAt: string;
}

export interface ProviderDashboardItem {
  id: string;
  name: string;
  services: ServiceType[];
  monthlyQuota: number;
  leadsAssignedCount: number;
  remainingQuota: number;
  assignedLeads: LeadListItem[];
}

export interface DashboardPayload {
  providers: ProviderDashboardItem[];
  recentLeads: LeadListItem[];
  totals: {
    providerCount: number;
    leadCount: number;
    assignmentCount: number;
  };
  lastUpdatedAt: string;
}

export interface LeadCreateResponse {
  message: string;
  lead: {
    id: string;
    shortId: string;
    assignedProviderNames: string[];
    serviceType: ServiceType;
  };
}
