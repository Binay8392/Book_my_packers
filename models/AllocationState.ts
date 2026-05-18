import { InferSchemaType, Model, Schema, model, models } from "mongoose";

import { SERVICE_TYPES } from "@/lib/constants";

const allocationStateSchema = new Schema(
  {
    serviceType: {
      type: String,
      required: true,
      unique: true,
      enum: SERVICE_TYPES
    },
    currentIndex: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    }
  },
  {
    timestamps: true
  }
);

export type AllocationStateDocument = InferSchemaType<typeof allocationStateSchema> & { _id: Schema.Types.ObjectId };
export const AllocationState =
  (models.AllocationState as Model<AllocationStateDocument>) || model<AllocationStateDocument>("AllocationState", allocationStateSchema);
