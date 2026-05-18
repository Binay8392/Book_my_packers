import mongoose, { ClientSession } from "mongoose";

import { connectToDatabase } from "@/lib/db";
import { sleep } from "@/lib/utils";

function isRetryableTransactionError(error: unknown) {
  if (!error || typeof error !== "object") {
    return false;
  }

  const maybeError = error as {
    code?: number;
    errorLabels?: string[];
    hasErrorLabel?: (label: string) => boolean;
  };

  return Boolean(
    maybeError.code === 112 ||
      maybeError.code === 244 ||
      maybeError.errorLabels?.includes("TransientTransactionError") ||
      maybeError.errorLabels?.includes("UnknownTransactionCommitResult") ||
      maybeError.hasErrorLabel?.("TransientTransactionError") ||
      maybeError.hasErrorLabel?.("UnknownTransactionCommitResult")
  );
}

export async function runTransactionWithRetry<T>(handler: (session: ClientSession) => Promise<T>, maxRetries = 5) {
  await connectToDatabase();

  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    const session = await mongoose.startSession();

    try {
      let result: T | undefined;

      await session.withTransaction(async () => {
        result = await handler(session);
      });

      return result as T;
    } catch (error) {
      if (attempt === maxRetries || !isRetryableTransactionError(error)) {
        throw error;
      }

      await sleep(attempt * 75);
    } finally {
      await session.endSession();
    }
  }

  throw new Error("Transaction retries exhausted.");
}
