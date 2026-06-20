import mongoose from "mongoose";

/* PDF Notes — আসল ফাইল সার্ভারের /uploads ফোল্ডারে থাকে,
   এখানে শুধু metadata (filename, path ইত্যাদি) থাকে। */
const pdfSchema = new mongoose.Schema(
  {
    chapterId: { type: String, required: true, index: true },
    title: { type: String, required: true },     // প্রদর্শনের নাম
    filename: { type: String, required: true },  // ডিস্কে সংরক্ষিত নাম
    originalName: { type: String },              // আসল ফাইলের নাম
    size: { type: Number },                      // bytes
    url: { type: String, required: true },       // /uploads/xxxxx.pdf
  },
  { timestamps: true }
);

export default mongoose.model("Pdf", pdfSchema);
