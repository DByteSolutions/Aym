import multer from "multer";
import os from "os";
import path from "path";
import crypto from "crypto";

// Disk storage to a temp dir — files are streamed to S3, never held in memory.
const storage = multer.diskStorage({
  destination: os.tmpdir(),
  filename: (req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${crypto.randomUUID()}-${safe}`);
  },
});

const GB = 1024 * 1024 * 1024;

export const uploadVideo = multer({
  storage,
  limits: { fileSize: 5 * GB },
}).single("video");

export const uploadBook = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 },
}).single("file");

export const uploadImage = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (/^image\//.test(file.mimetype)) return cb(null, true);
    cb(new Error("Only image files are allowed"));
  },
}).single("image");

export const uploadDocument = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype === "application/pdf" ||
      /^image\//.test(file.mimetype) ||
      file.mimetype === "text/plain" ||
      file.mimetype ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      return cb(null, true);
    }
    cb(new Error("Unsupported document type"));
  },
}).single("file");

export const cleanupTempFile = (file) => {
  if (file?.path) {
    import("fs").then((fs) => fs.promises.unlink(file.path).catch(() => {}));
  }
};
