import { DBOperation } from "@/lib/db/DBOperation";

export class AgentFileDas {
  constructor() {
    this.agentFileDB = new DBOperation("agent_files");
  }

  async createAgentFile(data) {
    return this.agentFileDB.create(data);
  }

  async getAgentFiles(filter) {
    return this.agentFileDB.getMany(filter);
  }

  async getAgentFile(filter) {
    return this.agentFileDB.getOne(filter);
  }

  async updateAgentFile(filter, data) {
    return this.agentFileDB.updateOne(filter, data);
  }

  async deleteAgentFile(filter) {
    return this.agentFileDB.deleteOne(filter);
  }
}

export const agentFileDas = new AgentFileDas();
