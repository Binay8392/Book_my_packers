import { generateConcurrentTestLeads } from "@/lib/allocation-engine";
import { handleRouteError, noStoreJson } from "@/lib/api-response";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const result = await generateConcurrentTestLeads();
    return noStoreJson(result);
  } catch (error) {
    return handleRouteError(error);
  }
}
