import {
  CompleteMultipartUploadCommand,
  CreateMultipartUploadCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
  UploadPartCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const requiredEnvironmentVariables = [
  "IDRIVE_ENDPOINT",
  "IDRIVE_REGION_CODE",
  "IDRIVE_ACCESS_KEY_ID",
  "IDRIVE_SECRET_ACCESS_KEY",
  "IDRIVE_BUCKET_NAME",
];

function getStorageConfig() {
  const missingVariables = requiredEnvironmentVariables.filter(
    (name) => !process.env[name]
  );

  if (missingVariables.length > 0) {
    throw new Error(
      `IDrive E2 storage is missing configuration: ${missingVariables.join(", ")}`
    );
  }

  return {
    bucket: process.env.IDRIVE_BUCKET_NAME,
    client: new S3Client({
      endpoint: process.env.IDRIVE_ENDPOINT,
      region: process.env.IDRIVE_REGION_CODE,
      forcePathStyle: true,
      credentials: {
        accessKeyId: process.env.IDRIVE_ACCESS_KEY_ID,
        secretAccessKey: process.env.IDRIVE_SECRET_ACCESS_KEY,
      },
    }),
  };
}

export async function createSingleUploadUrl({ key, contentType }) {
  const { bucket, client } = getStorageConfig();

  return getSignedUrl(
    client,
    new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: contentType }),
    { expiresIn: 15 * 60 }
  );
}

export async function createMultipartUpload({ key, contentType }) {
  const { bucket, client } = getStorageConfig();
  const result = await client.send(
    new CreateMultipartUploadCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
    })
  );

  if (!result.UploadId) {
    throw new Error("IDrive E2 did not return a multipart upload ID.");
  }

  return result.UploadId;
}

export async function createMultipartPartUrls({ key, uploadId, partCount }) {
  const { bucket, client } = getStorageConfig();

  return Promise.all(
    Array.from({ length: partCount }, async (_, index) => ({
      partNumber: index + 1,
      url: await getSignedUrl(
        client,
        new UploadPartCommand({
          Bucket: bucket,
          Key: key,
          UploadId: uploadId,
          PartNumber: index + 1,
        }),
        { expiresIn: 15 * 60 }
      ),
    }))
  );
}

export async function completeMultipartUpload({ key, uploadId, parts }) {
  const { bucket, client } = getStorageConfig();

  return client.send(
    new CompleteMultipartUploadCommand({
      Bucket: bucket,
      Key: key,
      UploadId: uploadId,
      MultipartUpload: { Parts: parts },
    })
  );
}

export async function createDownloadUrl(key) {
  const { bucket, client } = getStorageConfig();

  return getSignedUrl(
    client,
    new GetObjectCommand({ Bucket: bucket, Key: key }),
    { expiresIn: 5 * 60 }
  );
}

export async function deleteStoredObject(key) {
  const { bucket, client } = getStorageConfig();

  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}
