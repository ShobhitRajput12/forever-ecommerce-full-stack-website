import mongoose from "mongoose";

// Connect to MongoDB
const connectDB = async () => {
  mongoose.connection.on("connected", () => {
    console.log(`Connected to MongoDB`);
  });
  // The env value may already end with a slash; avoid creating `//e-commerce`.
  const mongoUri = process.env.MONGODB_URI?.replace(/\/+$/, "");
  if (!mongoUri) {
    throw new Error("MONGODB_URI is not configured");
  }
  await mongoose.connect(`${mongoUri}/e-commerce`);
};

export default connectDB;
