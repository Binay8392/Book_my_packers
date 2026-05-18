# Mini Lead Distribution System

Production-quality Mini Lead Distribution System built with Next.js 14 App Router, TypeScript, MongoDB Atlas, Mongoose, and Tailwind CSS.

## Features

- Public service request form at `/request-service`
- Automatic provider assignment for every lead
- Exact 3-provider assignment enforcement
- Mandatory provider rules per service type
- Persistent round-robin fairness using the `allocationStates` collection
- Concurrency-safe provider quota increments using MongoDB transactions and conditional atomic updates
- Database-level duplicate lead protection with a compound unique index on `phone + serviceType`
- Provider dashboard at `/dashboard` with polling every 5 seconds
- Webhook-driven quota resets only via `/api/webhook/reset-quota`
- Idempotent webhook handling via the `webhookEvents` collection
- Test tools at `/test-tools` for quota reset, webhook replay, and concurrent lead generation

## Tech Stack

- Next.js 14 App Router
- TypeScript
- MongoDB Atlas
- Mongoose
- Tailwind CSS

## Project Structure

```text
app/
  api/
    dashboard/route.ts
    leads/route.ts
    providers/route.ts
    test/generate-leads/route.ts
    webhook/reset-quota/route.ts
  dashboard/page.tsx
  request-service/page.tsx
  test-tools/page.tsx
  layout.tsx
  page.tsx
components/
  dashboard-view.tsx
  lead-request-form.tsx
  test-tools-panel.tsx
lib/
  allocation-engine.ts
  api-response.ts
  constants.ts
  dashboard.ts
  db.ts
  errors.ts
  transaction.ts
  utils.ts
  validators.ts
models/
  AllocationState.ts
  Lead.ts
  Provider.ts
  WebhookEvent.ts
scripts/
  seed.ts
```

## Data Model

### `providers`
- `name`
- `services[]`
- `monthlyQuota` (default 10)
- `leadsAssignedCount`
- `createdAt`

### `leads`
- `customerName`
- `phone`
- `city`
- `serviceType`
- `description`
- `assignedProviders[]`
- `createdAt`

Unique index:
- `{ phone: 1, serviceType: 1 }`

### `allocationStates`
- `serviceType`
- `currentIndex`

### `webhookEvents`
- `eventId`
- `processed`
- `createdAt`

## Assignment Rules

- Every accepted lead is assigned to exactly 3 providers
- Mandatory providers are attempted first, but only if quota remains
- Remaining slots are filled through persistent round-robin order
- The same provider cannot be assigned twice to the same lead
- If fewer than 3 quota-eligible providers are available, the lead request is rejected with a 409 response

### Mandatory Providers

- `Service 1`: `Provider 1`
- `Service 2`: `Provider 5`
- `Service 3`: `Provider 1` and `Provider 4`

### Round-Robin Pools

- `Service 1`: `Provider 2`, `Provider 3`, `Provider 4`
- `Service 2`: `Provider 6`, `Provider 7`, `Provider 8`
- `Service 3`: `Provider 2`, `Provider 3`, `Provider 5`, `Provider 6`, `Provider 7`, `Provider 8`

## Concurrency Safety

The allocation engine protects correctness under simultaneous lead creation by combining:

1. MongoDB transactions (`session.withTransaction`)
2. Retry logic for transient transaction conflicts
3. Conditional atomic provider increments using:

```js
$expr: { $lt: ["$leadsAssignedCount", "$monthlyQuota"] }
```

If another concurrent transaction consumes quota first, the current transaction aborts and retries or fails cleanly.

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create `.env.local`:

```bash
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>?retryWrites=true&w=majority
```

Important:
- Use MongoDB Atlas
- Ensure the cluster is configured as a replica set (Atlas clusters are)
- Allow your local IP in Atlas Network Access while testing locally

### 3. Seed the database

```bash
npm run seed
```

This seeds:
- Services: `Service 1`, `Service 2`, `Service 3`
- 8 providers
- 3 `allocationStates` records with `currentIndex = 0`

### 4. Start the app

```bash
npm run dev
```

Open:
- `http://localhost:3000/request-service`
- `http://localhost:3000/dashboard`
- `http://localhost:3000/test-tools`

## API Endpoints

### `POST /api/leads`
Creates a lead and assigns providers.

Example body:

```json
{
  "customerName": "Aarav Sharma",
  "phone": "9876543210",
  "city": "Bengaluru",
  "serviceType": "Service 1",
  "description": "Need packing and moving for a 2BHK apartment next weekend."
}
```

### `GET /api/leads`
Returns recent leads.

### `GET /api/providers`
Returns provider dashboard data.

### `GET /api/dashboard`
Returns provider cards, assignments, totals, and recent leads.

### `POST /api/webhook/reset-quota`
Resets all provider `leadsAssignedCount` values to `0`.

Example body:

```json
{
  "eventId": "reset-2026-05-18T10:00"
}
```

Calling the same `eventId` again is safe and idempotent.

### `POST /api/test/generate-leads`
Generates 10 leads concurrently to stress the allocation flow.

## Webhook Idempotency

Quota resets happen only through the webhook endpoint.

The endpoint stores each `eventId` in `webhookEvents` and marks it as processed after the reset completes.
If the same event is replayed, the endpoint returns `alreadyProcessed: true` and does not apply the effect again.

## Vercel Deployment

### 1. Push the repository

Commit the project to GitHub, GitLab, or Bitbucket.

### 2. Create a Vercel project

- Import the repository into Vercel
- Framework preset: `Next.js`

### 3. Add environment variables in Vercel

Add:
- `MONGODB_URI`

### 4. Ensure MongoDB Atlas network access

For production, prefer Atlas VPC peering or properly scoped IP rules.
At minimum, allow Vercel egress access using Atlas guidance for your deployment setup.

### 5. Deploy

Vercel will run:

```bash
npm install
npm run build
```

## Verification Checklist

After seeding and running the app:

1. Submit leads from `/request-service`
2. Confirm `/dashboard` updates within 5 seconds
3. Re-submit the same `phone + serviceType` and verify a 409 duplicate error
4. Trigger quota reset from `/test-tools`
5. Replay the webhook and verify idempotency
6. Generate 10 simultaneous leads and confirm no quota overflow occurs

## Notes

- The app stores all allocation state in MongoDB, never in memory
- No random provider selection is used
- Quota reset intentionally does not reset `allocationStates`, preserving fair rotation continuity across reset cycles
- Phone numbers are normalized to digits before storage so duplicate checks remain consistent
