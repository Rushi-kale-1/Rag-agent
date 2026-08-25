import { DBOperation } from "@/lib/db/DBOperation";

export class UserDas {
  constructor() {
    this.userDB = new DBOperation("users");
  }

  async createUser(data) {
    return await this.userDB.create(data);
  }

  async getUserByEmail(email) {
    return await this.userDB.getOne({ email });
  }

  async getUserById(id) {
    return await this.userDB.getById(id);
  }

  async updateUser(filter, data) {
    return await this.userDB.updateOne(filter, data);
  }

  async deleteUser(filter) {
    return await this.userDB.deleteOne(filter);
  }

  async userExists(email) {
    return await this.userDB.exists({ email });
  }
}

export const userDas = new UserDas();