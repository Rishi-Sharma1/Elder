import mongoose from "mongoose";

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    category: {
      type: String,
      enum: ["healthcare", "companionship", "events", "groceries", "wellness", "general"],
      default: "general",
    },
    ngo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    city: {
      type: String,
      trim: true,
      default: "",
    },
    bannerColor: {
      type: String,
      default: "#0F766E",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Group", groupSchema);

