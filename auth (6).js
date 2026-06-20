import mongoose from "mongoose";
import bcrypt from "bcryptjs";

/* ব্যবহারকারী — সাধারণ user এবং admin দুই role-ই এই মডেলে */
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ["user", "admin"], default: "user" },

    // ব্যক্তিগত ডেটা (ড্যাশবোর্ড)
    bookmarks: [{ type: String }],                 // chapterId-র তালিকা
    progress: [{ type: String }],                  // সম্পন্ন chapterId-র তালিকা
    notes: { type: Map, of: String, default: {} }, // chapterId -> নোট টেক্সট
    quizScores: [
      {
        chapterId: String,
        chapterName: String,
        score: Number,
        total: Number,
        mode: String,         // "practice" | "mock"
        date: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// সেভ করার আগে পাসওয়ার্ড hash
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// পাসওয়ার্ড মিলিয়ে দেখা
userSchema.methods.matchPassword = function (entered) {
  return bcrypt.compare(entered, this.password);
};

export default mongoose.model("User", userSchema);
