import { connectToDatabase } from "@/lib/db";
import { Provider } from "@/models/Provider";
import { Lead } from "@/models/Lead";
import type { DashboardPayload, LeadListItem, ProviderDashboardItem } from "@/types";
import { parseProviderOrder, toShortId } from "@/lib/utils";

function toLeadItem(lead: any): LeadListItem {
  const providerNames = (lead.assignedProviders ?? []).map((provider: any) => provider.name);

  return {
    id: String(lead._id),
    shortId: toShortId(String(lead._id)),
    customerName: lead.customerName,
    phone: lead.phone,
    city: lead.city,
    serviceType: lead.serviceType,
    description: lead.description,
    assignedProviderNames: providerNames,
    createdAt: new Date(lead.createdAt).toISOString()
  };
}

export async function getDashboardPayload(): Promise<DashboardPayload> {
  await connectToDatabase();

  const [providers, leads] = await Promise.all([
    Provider.find({}).sort({ name: 1 }).lean(),
    Lead.find({}).sort({ createdAt: -1 }).populate("assignedProviders", "name").lean()
  ]);

  const providerLeadMap = new Map<string, LeadListItem[]>();
  const leadItems = leads.map((lead) => toLeadItem(lead));

  leadItems.forEach((lead, index) => {
    const sourceLead = leads[index] as any;

    for (const provider of sourceLead.assignedProviders ?? []) {
      const key = String(provider._id);
      const list = providerLeadMap.get(key) ?? [];
      list.push(lead);
      providerLeadMap.set(key, list);
    }
  });

  const providerItems: ProviderDashboardItem[] = providers
    .map((provider) => {
      const assignedLeads = providerLeadMap.get(String(provider._id)) ?? [];

      return {
        id: String(provider._id),
        name: provider.name,
        services: provider.services,
        monthlyQuota: provider.monthlyQuota,
        leadsAssignedCount: provider.leadsAssignedCount,
        remainingQuota: Math.max(provider.monthlyQuota - provider.leadsAssignedCount, 0),
        assignedLeads
      };
    })
    .sort((left, right) => parseProviderOrder(left.name) - parseProviderOrder(right.name));

  return {
    providers: providerItems,
    recentLeads: leadItems,
    totals: {
      providerCount: providerItems.length,
      leadCount: leadItems.length,
      assignmentCount: providerItems.reduce((sum, provider) => sum + provider.leadsAssignedCount, 0)
    },
    lastUpdatedAt: new Date().toISOString()
  };
}

export async function getProvidersPayload() {
  const dashboard = await getDashboardPayload();
  return dashboard.providers;
}
