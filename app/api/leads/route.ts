import { noStoreJson, handleRouteError } from "@/lib/api-response";
import { createLeadWithAssignment } from "@/lib/allocation-engine";
import { connectToDatabase } from "@/lib/db";
import { Lead } from "@/models/Lead";
import { toShortId } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDatabase();

    const leads = await Lead.find({}).sort({ createdAt: -1 }).populate("assignedProviders", "name").lean();

    return noStoreJson({
      leads: leads.map((lead: any) => ({
        id: String(lead._id),
        shortId: toShortId(String(lead._id)),
        customerName: lead.customerName,
        phone: lead.phone,
        city: lead.city,
        serviceType: lead.serviceType,
        description: lead.description,
        assignedProviderNames: (lead.assignedProviders ?? []).map((provider: any) => provider.name),
        createdAt: new Date(lead.createdAt).toISOString()
      }))
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await createLeadWithAssignment(body);
    return noStoreJson(result, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
