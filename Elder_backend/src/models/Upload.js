import mongoose from "mongoose";

const uploadSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    folder: {
      type: String,
      enum: ["profiles", "posts", "ids"],
      required: true,
    },
    contentType: {
      type: String,
      required: true,
      enum: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
    },
    size: {
      type: Number,
      required: true,
    },
    // Store raw binary Buffer (avoids ~33% Base64 overhead)
    data: {
      type: Buffer,
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Upload", uploadSchema);
