import mongoose from "mongoose";

/* MCQ প্রশ্ন — Practice Set ও Mock Test দুই জায়গাতেই ব্যবহৃত হয়।
   chapterId = Chapter._id (অথবা frontend builtInId)। */
const quizSchema = new mongoose.Schema(
  {
    chapterId: { type: String, required: true, index: true },
    question: { type: String, required: true },
    options: {
      type: [String],
      validate: [(v) => v.length >= 2, "কমপক্ষে ২টি অপশন দিতে হবে"],
    },
    correctIndex: { type: Number, required: true }, // সঠিক উত্তরের index (0-based)
    explanation: { type: String, default: "" },     // ব্যাখ্যা (ঐচ্ছিক)
  },
  { timestamps: true }
);

export default mongoose.model("Quiz", quizSchema);
