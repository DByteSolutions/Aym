import { S3Client } from "@aws-sdk/client-s3";
import env from "./env.js";

const hasCredentials = Boolean(env.aws.accessKeyId && env.aws.secretAccessKey);

export const s3 = new S3Client({
  region: env.aws.region,
  ...(hasCredentials
    ? {
        credentials: {
          accessKeyId: env.aws.accessKeyId,
          secretAccessKey: env.aws.secretAccessKey,
        },
      }
    : {}),
});

export const awsConfigured = () =>
  Boolean(env.aws.videosBucket || env.aws.booksBucket);
