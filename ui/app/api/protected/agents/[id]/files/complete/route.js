import { ObjectId } from "mongodb";

import { getOwnedAgent } from "@/lib/agents/agentAccess";
import { agentFileDas } from "@/lib/db/collectionDas/agentFileDas";
import { completeMultipartUpload } from "@/lib/storage/idriveE2";

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const access = await getOwnedAgent(request, id);

    if (access.error) {
      return Response.json(
        { success: false, message: access.error },
        { status: access.status }
      );
    }

    const { fileId, parts = [] } = await request.json();
    const file = await agentFileDas.getAgentFile({
      _id: new ObjectId(fileId),
      agentId: id,
      uploadStatus: "uploading",
    });

    if (!file) {
      return Response.json(
        { success: false, message: "Upload was not found or is already complete." },
        { status: 404 }
      );
    }

    if (file.multipartUploadId) {
      if (!Array.isArray(parts) || parts.length !== file.partCount) {
        return Response.json(
          { success: false, message: "Every multipart upload part must be completed." },
          { status: 400 }
        );
      }

      await completeMultipartUpload({
        key: file.objectKey,
        uploadId: file.multipartUploadId,
        parts: parts.map(({ partNumber, etag }) => ({
          PartNumber: partNumber,
          ETag: etag,
        })),
      });
    }

    await agentFileDas.updateAgentFile(
      { _id: file._id },
      {
        uploadStatus: "uploaded",
        multipartUploadId: null,
        updatedAt: new Date(),
      }
    );

    return Response.json({ success: true });
  } catch (error) {
    console.error("POST /api/protected/agents/[id]/files/complete error:", error);

    return Response.json(
      { success: false, message: "Unable to complete the file upload." },
      { status: 500 }
    );
  }
}
