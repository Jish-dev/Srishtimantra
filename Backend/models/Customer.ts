
import mongoose, {
  Schema,
  type InferSchemaType,
} from "mongoose";

const customerSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: /^[6-9]\d{9}$/,
    },

    phoneVerified: {
      type: Boolean,
      default: false,
    },

    authProvider: {
      type: String,
      enum: ["phone", "google"],
      default: "phone",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

customerSchema.index({ email: 1 });

export type CustomerDocument = InferSchemaType<
  typeof customerSchema
>;

const Customer =
  mongoose.models.Customer ||
  mongoose.model("Customer", customerSchema);

export default Customer;
