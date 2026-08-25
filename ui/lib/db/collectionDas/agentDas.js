import { DBOperation } from "@/lib/db/DBOperation";

export class AgentDas {
  constructor() {
    this.agentDB = new DBOperation("agents");
  }

  async createAgent(data) {
    return await this.agentDB.create(data);
  }

  async getAgentById(id) {
    return await this.agentDB.getById(id);
  }

  async getAgentByName(name) {
    return await this.agentDB.getOne({
      name,
    });
  }

  async getAgents(filter = {}) {
    return await this.agentDB.getMany(filter);
  }

  async updateAgent(filter, data) {
    return await this.agentDB.updateOne(
      filter,
      data
    );
  }

  async deleteAgent(filter) {
    return await this.agentDB.deleteOne(filter);
  }

  async agentExists(filter) {
    return await this.agentDB.exists(filter);
  }

  async countAgents(filter = {}) {
    return await this.agentDB.count(filter);
  }
}

export const agentDas = new AgentDas();