import mongoose from "mongoose";
import { required } from "zod/mini";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    queueId: {
      type: mongoose.Schema.Types.ObjectId, ref: "Queue", default: null
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    image: {
      type: String,
      required: false,

    },

    role: {
      type: String,
      enum: ["super_admin", "clinic_admin", "employee"],
      default: "employee",
    },
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",

    }
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);



export default User;