import { getOwnedAgent, serializeAgent } from "@/lib/agents/agentAccess";
import { agentDas } from "@/lib/db/collectionDas/agentDas";

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const access = await getOwnedAgent(request, id);

    if (access.error) {
      return Response.json(
        { success: false, message: access.error },
        { status: access.status }
      );
    }

    const { instructions } = await request.json();

    if (typeof instructions !== "string" || instructions.length > 12000) {
      return Response.json(
        {
          success: false,
          message: "Instructions must be text with at most 12,000 characters.",
        },
        { status: 400 }
      );
    }

    const update = {
      instructions: instructions.trim(),
      updatedAt: new Date(),
    };

    await agentDas.updateAgent({ _id: access.agent._id }, update);

    return Response.json({
      success: true,
      agent: serializeAgent({ ...access.agent, ...update }),
    });
  } catch (error) {
    console.error("PATCH /api/protected/agents/[id] error:", error);

    return Response.json(
      { success: false, message: "Unable to save agent instructions." },
      { status: 500 }
    );
  }
}
