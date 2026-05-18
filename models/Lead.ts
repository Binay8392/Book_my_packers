import { InferSchemaType, Model, Schema, model, models } from "mongoose";

import { SERVICE_TYPES } from "@/lib/constants";
import { normalizePhone } from "@/lib/utils";

const leadSchema = new Schema(
  {
    customerName: {
      type: String,
      required: true,
      trim: true
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      set: normalizePhone
    },
    city: {
      type: String,
      required: true,
      trim: true
    },
    serviceType: {
      type: String,
      required: true,
      enum: SERVICE_TYPES
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    assignedProviders: [
      {
        type: Schema.Types.ObjectId,
        ref: "Provider",
        required: true
      }
    ]
  },
  {
    timestamps: { createdAt: true, updatedAt: false }
  }
);

leadSchema.index({ phone: 1, serviceType: 1 }, { unique: true });

export type LeadDocument = InferSchemaType<typeof leadSchema> & { _id: Schema.Types.ObjectId };
export const Lead = (models.Lead as Model<LeadDocument>) || model<LeadDocument>("Lead", leadSchema);
