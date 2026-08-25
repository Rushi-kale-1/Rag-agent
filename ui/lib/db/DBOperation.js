import { ObjectId } from "mongodb";
import { connectDB } from "@/lib/db/mongoDbConnection";

export class DBOperation {
  constructor(collectionName) {
    this.collectionName = collectionName;
  }

  async getCollection() {
    const db = await connectDB();

    return db.collection(this.collectionName);
  }

  async create(data) {
    const collection = await this.getCollection();

    return await collection.insertOne(data);
  }
  /**
   * `id` must be passed as a MongoDB ObjectId string (24-character hex),
   * not as an `ObjectId` instance.
   */
  async getById(id) {
    const collection = await this.getCollection();

    let objectId;

    try {
      objectId = new ObjectId(id);
    } catch (error) {
      return null;
    }

    return await collection.findOne({
      _id: objectId,
    });
  }

  async getOne(filter) {
    const collection = await this.getCollection();

    return await collection.findOne(filter);
  }

  async getMany(filter = {}) {
    const collection = await this.getCollection();

    return await collection.find(filter).toArray();
  }

  async updateOne(filter, data) {
    const collection = await this.getCollection();

    return await collection.updateOne(
      filter,
      {
        $set: data,
      }
    );
  }

  async deleteOne(filter) {
    const collection = await this.getCollection();

    return await collection.deleteOne(filter);
  }

  async exists(filter) {
    const collection = await this.getCollection();

    return (
      (await collection.countDocuments(
        filter,
        { limit: 1 }
      )) > 0
    );
  }

  async count(filter = {}) {
    const collection = await this.getCollection();

    return await collection.countDocuments(filter);
  }
}