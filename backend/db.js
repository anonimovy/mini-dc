import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/mini_discord");
    console.log("✅ Połączono z MongoDB");
  } catch (err) {
    console.error("❌ Błąd połączenia z bazą:", err.message);
    process.exit(1);
  }
};
