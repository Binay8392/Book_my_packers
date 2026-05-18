import mongoose from "mongoose";

import { AllocationState } from "@/models/AllocationState";
import { Lead } from "@/models/Lead";
import { Provider } from "@/models/Provider";
import { WebhookEvent } from "@/models/WebhookEvent";
import { PROVIDER_SEED, SERVICE_TYPES } from "@/lib/constants";
import { connectToDatabase } from "@/lib/db";

async function seed() {
  await connectToDatabase();

  await Promise.all([
    Provider.syncIndexes(),
    Lead.syncIndexes(),
    AllocationState.syncIndexes(),
    WebhookEvent.syncIndexes()
  ]);

  await Promise.all([
    Lead.deleteMany({}),
    Provider.deleteMany({}),
    AllocationState.deleteMany({}),
    WebhookEvent.deleteMany({})
  ]);

  await Provider.insertMany(
    PROVIDER_SEED.map((provider) => ({
      ...provider,
      leadsAssignedCount: 0
    }))
  );

  await AllocationState.insertMany(
    SERVICE_TYPES.map((serviceType) => ({
      serviceType,
      currentIndex: 0
    }))
  );

  console.log("Seed completed successfully.");
  console.table(
    PROVIDER_SEED.map((provider) => ({
      name: provider.name,
      services: provider.services.join(", "),
      monthlyQuota: provider.monthlyQuota
    }))
  );
}

seed()
  .catch((error) => {
    console.error("Seed failed", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
