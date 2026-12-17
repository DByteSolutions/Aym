import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Base uploads directory
const UPLOADS_DIR = path.join(__dirname, "../../uploads");

// Ensure uploads directory exists
const ensureUploadsDir = () => {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
};

// Upload file to local storage
export const uploadToLocal = async ({ file, kind = "video", folder = "" }) => {
  ensureUploadsDir();

  const targetFolder = folder || `${kind}s`;
  const folderPath = path.join(UPLOADS_DIR, targetFolder);

  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
  }

  const ext = path.extname(file.originalname || "") || "";
  const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
  const filePath = path.join(folderPath, filename);

  // Copy file from temp location to uploads
  await fs.promises.copyFile(file.path, filePath);

  // Return the relative path that can be served
  const relativePath = path.join(targetFolder, filename).replace(/\\/g, "/");
  return {
    key: relativePath,
    bucket: "local",
    url: `/uploads/${relativePath}`,
  };
};

// Resolve media URL for local storage
export const resolveLocalUrl = (storedValue) => {
  if (!storedValue) return null;

  // If it's already a full URL or starts with /uploads/, return as-is
  if (/^https?:\/\//i.test(storedValue) || storedValue.startsWith("/uploads/")) {
    return { url: storedValue, signed: false };
  }

  // Otherwise treat as local file path
  return {
    url: `/uploads/${storedValue}`,
    signed: false,
  };
};

// Delete file from local storage
export const deleteFromLocal = async (key) => {
  if (!key || /^https?:\/\//i.test(key) || key.startsWith("/uploads/")) return;

  const filePath = path.join(UPLOADS_DIR, key);

  try {
    if (fs.existsSync(filePath)) {
      await fs.promises.unlink(filePath);
    }
  } catch (error) {
    console.error("Error deleting local file:", error);
  }
};

export default {
  uploadToLocal,
  resolveLocalUrl,
  deleteFromLocal,
};
