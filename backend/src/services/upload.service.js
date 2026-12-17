import fs from "fs";
import path from "path";
import crypto from "crypto";
import { PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3, awsConfigured } from "../config/aws.js";
import env from "../config/env.js";
import ApiError from "../utils/ApiError.js";
import { uploadToLocal, resolveLocalUrl, deleteFromLocal } from "./localStorage.service.js";

const BUCKETS = {
  video: () => env.aws.videosBucket,
  book: () => env.aws.booksBucket,
  image: () => env.aws.videosBucket,
};

// Uploads a temp file to S3 and returns the object key.
// Store the returned key (e.g. "videos/abc.mp4") in lesson.videoUrl / book.fileUrl.
export const uploadToS3 = async ({ file, kind = "video", folder = "" }) => {
  // Use local storage if AWS is not configured
  if (!awsConfigured()) {
    return uploadToLocal({ file, kind, folder });
  }

  const bucket = BUCKETS[kind]?.() || env.aws.videosBucket;
  if (!bucket) throw new ApiError(503, "S3 bucket is not configured");

  const ext = path.extname(file.originalname || "") || "";
  const key = `${folder || kind + "s"}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;

  const body = fs.createReadStream(file.path);
  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: file.mimetype || "application/octet-stream",
    })
  );
  return { key, bucket, url: key };
};

// If the stored value is an external URL (YouTube etc.) return it as-is.
// Otherwise treat it as an S3 object key and return a time-limited signed URL.
export const resolveMediaUrl = async (storedValue, { kind = "video", expiresIn } = {}) => {
  if (!storedValue) return null;
  if (/^https?:\/\//i.test(storedValue)) return { url: storedValue, signed: false };

  // Use local storage if AWS is not configured
  if (!awsConfigured()) {
    return resolveLocalUrl(storedValue);
  }

  const bucket = BUCKETS[kind]?.() || env.aws.videosBucket;
  if (!bucket) throw new ApiError(503, "S3 bucket is not configured");

  const url = await getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket: bucket, Key: storedValue }),
    { expiresIn: expiresIn ?? env.aws.signedUrlExpiry }
  );
  return { url, signed: true, expiresIn: expiresIn ?? env.aws.signedUrlExpiry };
};

export const deleteFromS3 = async (key, kind = "video") => {
  if (!key || /^https?:\/\//i.test(key)) return;

  // Use local storage if AWS is not configured
  if (!awsConfigured()) {
    return deleteFromLocal(key);
  }

  const bucket = BUCKETS[kind]?.() || env.aws.videosBucket;
  if (!bucket) return;
  await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
};
