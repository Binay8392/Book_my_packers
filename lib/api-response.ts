import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { AppError, DuplicateLeadError, isMongoDuplicateKeyError } from "@/lib/errors";

export function noStoreJson(data: unknown, init?: ResponseInit) {
  const headers = new Headers(init?.headers);
  headers.set("Cache-Control", "no-store");
  return NextResponse.json(data, { ...init, headers });
}

export function handleRouteError(error: unknown) {
  if (error instanceof ZodError) {
    return noStoreJson(
      {
        error: error.issues[0]?.message ?? "Validation failed."
      },
      { status: 400 }
    );
  }

  if (isMongoDuplicateKeyError(error)) {
    const duplicateError = new DuplicateLeadError();
    return noStoreJson({ error: duplicateError.message }, { status: duplicateError.statusCode });
  }

  if (error instanceof AppError) {
    return noStoreJson({ error: error.message }, { status: error.statusCode });
  }

  const message = error instanceof Error ? error.message : "Internal server error.";
  return noStoreJson({ error: message }, { status: 500 });
}
