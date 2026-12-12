
import mongoose from "mongoose";
import { setServers } from "node:dns";

const connectDatabase = async (): Promise<void> => {
  // Use Google DNS for MongoDB SRV records.
  setServers(["8.8.8.8", "8.8.4.4"]);

  const databaseUri = process.env.MONGODB_URI;

  if (!databaseUri) {
    throw new Error("MONGODB_URI is missing from environment variables.");
  }

  await mongoose.connect(databaseUri);

  console.log("MongoDB connected successfully.");
};

export default connectDatabase;
