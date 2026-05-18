import { InferSchemaType, Model, Schema, model, models } from "mongoose";

import { DEFAULT_MONTHLY_QUOTA, SERVICE_TYPES } from "@/lib/constants";

const providerSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    services: {
      type: [String],
      required: true,
      enum: SERVICE_TYPES
    },
    monthlyQuota: {
      type: Number,
      required: true,
      default: DEFAULT_MONTHLY_QUOTA,
      min: 0
    },
    leadsAssignedCount: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: true }
  }
);

export type ProviderDocument = InferSchemaType<typeof providerSchema> & { _id: Schema.Types.ObjectId };
export const Provider = (models.Provider as Model<ProviderDocument>) || model<ProviderDocument>("Provider", providerSchema);
