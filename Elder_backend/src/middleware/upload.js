import multer from "multer";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, PNG, and WebP images are allowed."), false);
  }
};

export function createImageUpload(maxBytes) {
  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: maxBytes,
    },
  });
}

// Default export (200 KB cap) for compatibility with existing imports
export const MAX_PROFILE_BYTES = 100 * 1024; // 100 KB
export const MAX_POST_BYTES = 200 * 1024; // 200 KB
export const MAX_ID_BYTES = 200 * 1024; // 200 KB

const upload = createImageUpload(MAX_ID_BYTES);
export default upload;
