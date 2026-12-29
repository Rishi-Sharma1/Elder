import express from "express";
import mongoose from "mongoose";
import Upload from "../models/Upload.js";
import verifyUser from "../middleware/verifyUser.js";
import requireRole from "../middleware/requireRole.js";
import {
  createImageUpload,
  MAX_PROFILE_BYTES,
  MAX_POST_BYTES,
  MAX_ID_BYTES,
} from "../middleware/upload.js";

const router = express.Router();

const profileUpload = createImageUpload(MAX_PROFILE_BYTES);
const postUpload = createImageUpload(MAX_POST_BYTES);
const idUpload = createImageUpload(MAX_ID_BYTES);

const runSingleUpload = (uploader, label, maxKB) => (req, res, next) => {
  uploader.single("file")(req, res, (err) => {
    if (!err) return next();
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        message: `${label} must be ${maxKB} KB or smaller.`,
      });
    }
    return res.status(400).json({
      message: err.message || "Invalid image upload.",
    });
  });
};

const buildFileUrl = (req, id) => {
  const host = req.get("host");
  const protocol =
    req.protocol === "https" || req.get("x-forwarded-proto") === "https"
      ? "https"
      : req.protocol;
  return `${protocol}://${host}/upload/${id}`;
};

// POST /upload/profile-photo — max 100 KB (auto-replaces user's previous profile photo)
router.post(
  "/profile-photo",
  verifyUser,
  runSingleUpload(profileUpload, "Profile photo", 100),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided." });
      }

      // Remove old profile photo to keep MongoDB storage lean
      await Upload.deleteMany({ owner: req.user._id, folder: "profiles" });

      const doc = await Upload.create({
        owner: req.user._id,
        folder: "profiles",
        contentType: req.file.mimetype,
        size: req.file.size,
        data: req.file.buffer,
      });

      res.status(201).json({
        id: doc._id,
        url: buildFileUrl(req, doc._id),
        size: doc.size,
      });
    } catch (err) {
      console.error("PROFILE PHOTO UPLOAD ERROR:", err);
      res.status(500).json({ message: "Failed to save profile photo." });
    }
  }
);

// POST /upload/post-image — NGO community post photo, max 200 KB
router.post(
  "/post-image",
  verifyUser,
  requireRole("ngo"),
  runSingleUpload(postUpload, "Post photo", 200),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided." });
      }

      const doc = await Upload.create({
        owner: req.user._id,
        folder: "posts",
        contentType: req.file.mimetype,
        size: req.file.size,
        data: req.file.buffer,
      });

      res.status(201).json({
        id: doc._id,
        url: buildFileUrl(req, doc._id),
        size: doc.size,
      });
    } catch (err) {
      console.error("POST IMAGE UPLOAD ERROR:", err);
      res.status(500).json({ message: "Failed to save post image." });
    }
  }
);

// POST /upload/id-document — ID verification image, max 200 KB (auto-replaces previous ID)
router.post(
  "/id-document",
  verifyUser,
  runSingleUpload(idUpload, "ID document", 200),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No ID document provided." });
      }

      // Remove old ID document so duplicates don't accumulate
      await Upload.deleteMany({ owner: req.user._id, folder: "ids" });

      const doc = await Upload.create({
        owner: req.user._id,
        folder: "ids",
        contentType: req.file.mimetype,
        size: req.file.size,
        data: req.file.buffer,
      });

      res.status(201).json({
        id: doc._id,
        url: buildFileUrl(req, doc._id),
        size: doc.size,
      });
    } catch (err) {
      console.error("ID UPLOAD ERROR:", err);
      res.status(500).json({ message: "Failed to save ID document." });
    }
  }
);

// GET /upload/:id — streams binary image directly from MongoDB
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid image ID." });
    }

    const doc = await Upload.findById(id);
    if (!doc) {
      return res.status(404).json({ message: "Image not found." });
    }

    res.set("Content-Type", doc.contentType);
    res.set("Cache-Control", "public, max-age=604800"); // 7 days browser cache
    res.send(doc.data);
  } catch (err) {
    console.error("SERVE UPLOAD ERROR:", err);
    res.status(500).json({ message: "Failed to load image." });
  }
});

export default router;
