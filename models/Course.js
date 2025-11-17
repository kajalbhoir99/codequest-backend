import mongoose from "mongoose";

const LessonSchema = new mongoose.Schema({
  title: String,
  description: String,
  videoUrl: String,
  duration: Number,
});

const CourseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, unique: true, sparse: true }, // ✅ keep only one slug field
  description: { type: String, required: true },
  price: { type: Number, default: 0 },
  isPaid: { type: Boolean, default: false },  // ✅ new field
   
  category: String,
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  videoLinks: { type: [String], default: [] },
  enrolledStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  lessons: [LessonSchema],
  createdAt: { type: Date, default: Date.now },
  progress: [
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    videoIndex: Number,      // index of the video in videoLinks[]
    watchedSeconds: Number,  // how many seconds watched
    totalSeconds: Number     // total video length (optional)
  }
],



});

// ✅ Automatically generate slug before saving
CourseSchema.pre("save", function (next) {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "")
      .trim();
  }
  next();
});

const Course = mongoose.model("Course", CourseSchema);
export default Course;
