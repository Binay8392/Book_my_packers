import { getProvidersPayload } from "@/lib/dashboard";
import { handleRouteError, noStoreJson } from "@/lib/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const providers = await getProvidersPayload();
    return noStoreJson({ providers });
  } catch (error) {
    return handleRouteError(error);
  }
}
