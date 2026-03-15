// src/config/db.js
import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDB = async () => {
  try {
    console.log("env.MONGO_URI", env.MONGO_URI)
    await mongoose.connect(env.MONGO_URI, {
      autoIndex: true
    });

    console.log("✅ MongoDB connected");
  } catch (err) {
    console.error("❌ MongoDB connection failed", err.message);
    process.exit(1);
  }
};