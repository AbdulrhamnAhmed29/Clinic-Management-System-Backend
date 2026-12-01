import mongoose from "mongoose";

const counterSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
    },
    queueId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Queue",
      required: true,
    },
    dateString: {
      type: String,
      required: true,
    },
    seq: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

counterSchema.index(
  { tenantId: 1, queueId: 1, dateString: 1 },
  { unique: true }
);

const Counter = mongoose.model("Counter", counterSchema);

export default Counter;