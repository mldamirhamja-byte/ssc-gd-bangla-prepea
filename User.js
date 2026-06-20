import mongoose from "mongoose";

/* MongoDB কানেকশন — MONGO_URI .env ফাইল থেকে নেওয়া হয় */
export default async function connectDB() {
  try {
    const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ssc_gd_bangla";
    await mongoose.connect(uri);
    console.log("✅ MongoDB কানেক্ট হয়েছে:", mongoose.connection.host);
  } catch (err) {
    console.error("❌ MongoDB কানেকশন ব্যর্থ:", err.message);
    process.exit(1);
  }
}
