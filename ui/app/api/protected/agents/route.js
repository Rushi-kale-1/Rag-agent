import { agentDas } from "@/lib/db/collectionDas/agentDas";

function serializeAgent(agent) {
  return {
    ...agent,
    _id: agent._id.toString(),
  };
}

export async function GET(request) {
  try {
    if (!request.headers.get("x-user-id")) {
      return Response.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const agents = await agentDas.getAgents({
      createdBy: request.headers.get("x-user-id"),
    });

    return Response.json({
      success: true,
      agents: agents.map(serializeAgent),
    });
  } catch (error) {
    console.error("GET /api/protected/agents error:", error);

    return Response.json(
      { success: false, message: "Unable to load agents." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const userId = request.headers.get("x-user-id");

    if (!userId) {
      return Response.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { name, description, model } = await request.json();

    if (!name?.trim() || !description?.trim() || !model) {
      return Response.json(
        { success: false, message: "Name, description, and model are required." },
        { status: 400 }
      );
    }

    const agent = {
      name: name.trim(),
      description: description.trim(),
      model,
      status: "active",
      createdAt: new Date(),
      createdBy: userId,
    };

    const result = await agentDas.createAgent(agent);

    return Response.json(
      {
        success: true,
        agent: serializeAgent({ ...agent, _id: result.insertedId }),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/protected/agents error:", error);

    return Response.json(
      { success: false, message: "Unable to create agent." },
      { status: 500 }
    );
  }
}
