import { resetQuotaViaWebhook } from "@/lib/allocation-engine";
import { handleRouteError, noStoreJson } from "@/lib/api-response";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await resetQuotaViaWebhook(body);
    return noStoreJson(result);
  } catch (error) {
    return handleRouteError(error);
  }
}
