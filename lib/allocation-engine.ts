import type { ClientSession } from "mongoose";

import { AllocationState } from "@/models/AllocationState";
import { Lead } from "@/models/Lead";
import { Provider } from "@/models/Provider";
import { WebhookEvent } from "@/models/WebhookEvent";
import { MANDATORY_PROVIDER_NAMES, ROUND_ROBIN_PROVIDER_NAMES, SERVICE_TYPES, TOTAL_PROVIDERS_PER_LEAD } from "@/lib/constants";
import { AllocationError, DuplicateLeadError } from "@/lib/errors";
import { connectToDatabase } from "@/lib/db";
import { runTransactionWithRetry } from "@/lib/transaction";
import { parseProviderOrder, toShortId } from "@/lib/utils";
import { leadInputSchema, webhookSchema } from "@/lib/validators";
import type { LeadInput, ServiceType } from "@/types";

interface ProviderSnapshot {
  _id: string;
  name: string;
  services: ServiceType[];
  monthlyQuota: number;
  leadsAssignedCount: number;
}

interface RoundRobinSelectionResult {
  selectedNames: string[];
  nextIndex: number;
}

function canAcceptLead(provider: ProviderSnapshot | undefined) {
  return Boolean(provider && provider.leadsAssignedCount < provider.monthlyQuota);
}

export function pickRoundRobinProviders(
  serviceType: ServiceType,
  providersByName: Map<string, ProviderSnapshot>,
  excludedNames: Set<string>,
  requiredCount: number,
  currentIndex: number
): RoundRobinSelectionResult {
  const pool = ROUND_ROBIN_PROVIDER_NAMES[serviceType];

  if (pool.length === 0 || requiredCount <= 0) {
    return {
      selectedNames: [],
      nextIndex: 0
    };
  }

  const safeStartIndex = currentIndex % pool.length;
  const selectedNames: string[] = [];
  let lastSelectedIndex: number | null = null;

  for (let offset = 0; offset < pool.length && selectedNames.length < requiredCount; offset += 1) {
    const index = (safeStartIndex + offset) % pool.length;
    const providerName = pool[index];
    const provider = providersByName.get(providerName);

    if (!canAcceptLead(provider) || excludedNames.has(providerName)) {
      continue;
    }

    selectedNames.push(providerName);
    excludedNames.add(providerName);
    lastSelectedIndex = index;
  }

  return {
    selectedNames,
    nextIndex: lastSelectedIndex === null ? safeStartIndex : (lastSelectedIndex + 1) % pool.length
  };
}

async function buildProviderMap(serviceType: ServiceType, session: ClientSession) {
  const providers = (await Provider.find({ services: serviceType }).session(session).lean()).sort(
    (left, right) => parseProviderOrder(left.name) - parseProviderOrder(right.name)
  );

  return new Map<string, ProviderSnapshot>(
    providers.map((provider) => [
      provider.name,
      {
        _id: String(provider._id),
        name: provider.name,
        services: provider.services,
        monthlyQuota: provider.monthlyQuota,
        leadsAssignedCount: provider.leadsAssignedCount
      }
    ])
  );
}

async function createLeadInsideTransaction(input: LeadInput, session: ClientSession) {
  const [lead] = await Lead.create(
    [
      {
        ...input,
        assignedProviders: []
      }
    ],
    { session }
  );

  const providersByName = await buildProviderMap(input.serviceType, session);
  const assignedNames: string[] = [];
  const assignedIds: string[] = [];
  const excludedNames = new Set<string>();

  for (const providerName of MANDATORY_PROVIDER_NAMES[input.serviceType]) {
    const provider = providersByName.get(providerName);

    if (!provider || excludedNames.has(providerName) || provider.leadsAssignedCount >= provider.monthlyQuota) {
      continue;
    }

    assignedNames.push(providerName);
    assignedIds.push(provider._id);
    excludedNames.add(providerName);
  }

  const allocationState = await AllocationState.findOneAndUpdate(
    { serviceType: input.serviceType },
    {
      $setOnInsert: {
        serviceType: input.serviceType,
        currentIndex: 0
      }
    },
    {
      new: true,
      upsert: true,
      session
    }
  );

  const remainingSlots = TOTAL_PROVIDERS_PER_LEAD - assignedIds.length;
  const roundRobinSelection = pickRoundRobinProviders(
    input.serviceType,
    providersByName,
    excludedNames,
    remainingSlots,
    allocationState.currentIndex
  );

  for (const providerName of roundRobinSelection.selectedNames) {
    const provider = providersByName.get(providerName);

    if (!provider) {
      continue;
    }

    assignedNames.push(providerName);
    assignedIds.push(provider._id);
  }

  if (assignedIds.length != TOTAL_PROVIDERS_PER_LEAD) {
    throw new AllocationError(
      `Unable to allocate ${TOTAL_PROVIDERS_PER_LEAD} providers for ${input.serviceType}. Check remaining quotas.`
    );
  }

  const providerUpdateResult = await Provider.updateMany(
    {
      _id: { $in: assignedIds },
      $expr: { $lt: ["$leadsAssignedCount", "$monthlyQuota"] }
    },
    {
      $inc: { leadsAssignedCount: 1 }
    },
    { session }
  );

  if (providerUpdateResult.modifiedCount !== assignedIds.length) {
    throw new AllocationError("Provider quota changed during allocation. Please retry the request.");
  }

  await AllocationState.updateOne(
    { _id: allocationState._id },
    {
      $set: { currentIndex: roundRobinSelection.nextIndex }
    },
    { session }
  );

  await Lead.updateOne(
    { _id: lead._id },
    {
      $set: {
        assignedProviders: assignedIds
      }
    },
    { session }
  );

  return {
    message: "Lead created and providers assigned successfully.",
    lead: {
      id: String(lead._id),
      shortId: toShortId(String(lead._id)),
      assignedProviderNames: assignedNames,
      serviceType: input.serviceType
    }
  };
}

export async function createLeadWithAssignment(rawInput: LeadInput) {
  await connectToDatabase();
  const input = leadInputSchema.parse(rawInput);

  try {
    return await runTransactionWithRetry((session) => createLeadInsideTransaction(input, session));
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      throw new DuplicateLeadError();
    }

    throw error;
  }
}

export async function resetQuotaViaWebhook(rawPayload: { eventId: string }) {
  await connectToDatabase();
  const payload = webhookSchema.parse(rawPayload);

  return runTransactionWithRetry(async (session) => {
    const event = await WebhookEvent.findOneAndUpdate(
      { eventId: payload.eventId },
      {
        $setOnInsert: {
          eventId: payload.eventId,
          processed: false
        }
      },
      {
        upsert: true,
        new: true,
        session
      }
    );

    if (event.processed) {
      return {
        message: `Webhook event ${payload.eventId} was already processed.`,
        eventId: payload.eventId,
        alreadyProcessed: true
      };
    }

    await Provider.updateMany(
      {},
      {
        $set: {
          leadsAssignedCount: 0
        }
      },
      { session }
    );

    await WebhookEvent.updateOne(
      { _id: event._id },
      {
        $set: {
          processed: true
        }
      },
      { session }
    );

    return {
      message: `Quota reset completed for event ${payload.eventId}.`,
      eventId: payload.eventId,
      alreadyProcessed: false
    };
  });
}

export async function generateConcurrentTestLeads() {
  const timestamp = Date.now();
  const serviceTypes = [...SERVICE_TYPES];

  const payloads: LeadInput[] = Array.from({ length: 10 }, (_, index) => ({
    customerName: `Test Customer ${index + 1}`,
    phone: `${timestamp}${index}`,
    city: index % 2 === 0 ? "Bengaluru" : "Hyderabad",
    serviceType: serviceTypes[index % serviceTypes.length],
    description: `Simultaneous lead ${index + 1} created for concurrency verification.`
  }));

  const results = await Promise.allSettled(payloads.map((payload) => createLeadWithAssignment(payload)));

  return {
    message: "Concurrent lead generation finished.",
    successful: results.filter((result) => result.status === "fulfilled").length,
    failed: results.filter((result) => result.status === "rejected").length,
    results: results.map((result, index) => {
      if (result.status === "fulfilled") {
        return {
          input: payloads[index],
          success: true,
          leadId: result.value.lead.id,
          assignedProviders: result.value.lead.assignedProviderNames
        };
      }

      return {
        input: payloads[index],
        success: false,
        error: result.reason instanceof Error ? result.reason.message : "Unknown error"
      };
    })
  };
}
