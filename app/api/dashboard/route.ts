import { getDashboardPayload } from "@/lib/dashboard";
import { handleRouteError, noStoreJson } from "@/lib/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const payload = await getDashboardPayload();
    return noStoreJson(payload);
  } catch (error) {
    return handleRouteError(error);
  }
}
