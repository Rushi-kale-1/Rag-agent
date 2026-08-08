import { Model, Document, FilterQuery, UpdateQuery } from "mongoose";
import { connectDB } from "@/lib/db/mongoDbConnection";

export class DBOperation<T extends Document> {
  private model: Model<T>;

  constructor(model: Model<T>) {
    this.model = model;
  }

  async create(data: Partial<T>): Promise<T> {
    await connectDB();

    const record = await this.model.create(data);

    return record;
  }

  async getById(id: string): Promise<T | null> {
    await connectDB();

    return this.model.findById(id);
  }

  async getOne(filter: FilterQuery<T>): Promise<T | null> {
    await connectDB();

    return this.model.findOne(filter);
  }

  async getMany(filter: FilterQuery<T> = {}): Promise<T[]> {
    await connectDB();

    return this.model.find(filter);
  }

  async updateById(
    id: string,
    data: UpdateQuery<T>
  ): Promise<T | null> {
    await connectDB();

    return this.model.findByIdAndUpdate(
      id,
      data,
      {
        new: true,
        runValidators: true,
      }
    );
  }

  async updateOne(
    filter: FilterQuery<T>,
    data: UpdateQuery<T>
  ): Promise<T | null> {
    await connectDB();

    return this.model.findOneAndUpdate(
      filter,
      data,
      {
        new: true,
        runValidators: true,
      }
    );
  }

  async deleteById(id: string): Promise<T | null> {
    await connectDB();

    return this.model.findByIdAndDelete(id);
  }

  async deleteOne(filter: FilterQuery<T>): Promise<T | null> {
    await connectDB();

    return this.model.findOneAndDelete(filter);
  }

  async exists(filter: FilterQuery<T>): Promise<boolean> {
    await connectDB();

    const result = await this.model.exists(filter);

    return result !== null;
  }

  async count(filter: FilterQuery<T> = {}): Promise<number> {
    await connectDB();

    return this.model.countDocuments(filter);
  }
}