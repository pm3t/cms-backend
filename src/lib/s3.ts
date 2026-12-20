import { S3Client } from '@aws-sdk/client-s3';

const endpoint = process.env.S3_ENDPOINT?.trim();
const accessKeyId = process.env.S3_ACCESS_KEY_ID?.trim();
const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY?.trim();
const region = process.env.S3_REGION?.trim() || 'auto';

export const S3_BUCKET_NAME = process.env.S3_BUCKET_NAME?.trim() || '';
export const S3_PUBLIC_URL = process.env.S3_PUBLIC_URL?.trim()?.replace(/\/$/, '') || '';

// Cloudflare R2 does not support S3 ACL headers; omit ACL when targeting R2 or when S3_ACL=none
const rawAcl = process.env.S3_ACL?.trim();
const isCloudflareR2 = Boolean(endpoint && endpoint.includes('r2.cloudflarestorage.com'));
export const S3_ACL: string | undefined =
    rawAcl === 'none' || rawAcl === ''
        ? undefined
        : rawAcl || (isCloudflareR2 ? undefined : 'public-read');

export const isS3Configured = Boolean(
    endpoint && accessKeyId && secretAccessKey && S3_BUCKET_NAME
);

export const s3Client = isS3Configured
    ? new S3Client({
          endpoint,
          region,
          credentials: {
              accessKeyId: accessKeyId!,
              secretAccessKey: secretAccessKey!,
          },
          forcePathStyle: true, // Compatible with Cloudflare R2, Backblaze B2, and MinIO
      })
    : null;
