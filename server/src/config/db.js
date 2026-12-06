import mongoose from "mongoose";

export async function connectDB() {
  mongoose.set("strictQuery", true);

  // Support both names so an existing server/.env using MONGO_URI
  // continues to work, while MONGODB_URI remains the documented name.
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error(
      "MongoDB URI is missing. Add MONGODB_URI (or MONGO_URI) to server/.env."
    );
  }

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 15000
    });
    console.log(`MongoDB connected: ${mongoose.connection.name}`);
  } catch (error) {
    console.error("MongoDB connection details:", {
      name: error.name,
      code: error.code,
      message: error.message
    });
    throw error;
  }
}
