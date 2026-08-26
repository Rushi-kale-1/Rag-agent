import { agentDas } from "@/lib/db/collectionDas/agentDas";

export async function getOwnedAgent(request, id) {
  const userId = request.headers.get("x-user-id");

  if (!userId) {
    return { error: "Unauthorized", status: 401 };
  }

  const agent = await agentDas.getAgentById(id);

  if (!agent || agent.createdBy !== userId) {
    return { error: "Agent not found", status: 404 };
  }

  return { agent, userId };
}

export function serializeAgent(agent) {
  return {
    ...agent,
    _id: agent._id.toString(),
  };
}
