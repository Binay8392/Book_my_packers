import { InferSchemaType, Model, Schema, model, models } from "mongoose";

const webhookEventSchema = new Schema(
  {
    eventId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    processed: {
      type: Boolean,
      required: true,
      default: false
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false }
  }
);

export type WebhookEventDocument = InferSchemaType<typeof webhookEventSchema> & { _id: Schema.Types.ObjectId };
export const WebhookEvent =
  (models.WebhookEvent as Model<WebhookEventDocument>) || model<WebhookEventDocument>("WebhookEvent", webhookEventSchema);
