import express from "express";
import Course from "../models/Course.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { authorizeRole } from "../middleware/roleMiddleware.js";

const router = express.Router();

/* ✅ Create New Course (with optional price and multiple video links) */
router.post("/create-course", verifyToken, authorizeRole("instructor"), async (req, res) => {
  try {
    const { title, description, videoLinks, price } = req.body;

    if (!title || !description || !Array.isArray(videoLinks)) {
      return res
        .status(400)
        .json({ message: "Title, description, and valid videoLinks are required" });
    }

    const newCourse = await Course.create({
      title,
      description,
      videoLinks,
      price: price || 0, // ✅ Free by default
      instructor: req.user.id, // ✅ Ensures course is linked to instructor
    });

    res.status(201).json({
      message: "✅ Course created successfully",
      course: newCourse,
    });
  } catch (err) {
    console.error("❌ Error in create-course:", err);
    res.status(500).json({ error: err.message });
  }
});

/* ✅ Fetch Instructor’s Own Courses */
router.get("/my-courses", verifyToken, authorizeRole("instructor"), async (req, res) => {
  try {
    const courses = await Course.find({ instructor: req.user.id });
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ✅ View Enrolled Students for a Course */
router.get("/enrollments/:courseId", verifyToken, authorizeRole("instructor"), async (req, res) => {
  try {
    const { courseId } = req.params;
    const course = await Course.findById(courseId).populate("enrolledStudents", "name email");

    if (!course) return res.status(404).json({ message: "Course not found" });
    if (course.instructor.toString() !== req.user.id)
      return res.status(403).json({ message: "Not authorized" });

    res.json({ students: course.enrolledStudents });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ✅ Update Course (includes price now) */
router.put("/update-course/:id", verifyToken, authorizeRole("instructor"), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, videoLinks, price } = req.body;

    const course = await Course.findById(id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    if (course.instructor.toString() !== req.user.id)
      return res.status(403).json({ message: "Not authorized to edit this course" });

    // ✅ Update fields if provided
    course.title = title || course.title;
    course.description = description || course.description;
    course.videoLinks = Array.isArray(videoLinks) ? videoLinks : course.videoLinks;
    course.price = price !== undefined ? price : course.price; // ✅ Added support for updating price

    await course.save();
    res.json({ message: "✅ Course updated successfully", course });
  } catch (err) {
    console.error("❌ Error updating course:", err);
    res.status(500).json({ error: err.message });
  }
});
/* ✅ Delete Course */
router.delete("/delete-course/:id", verifyToken, authorizeRole("instructor"), async (req, res) => {
  try {
    const { id } = req.params;
    const course = await Course.findById(id);

    if (!course) return res.status(404).json({ message: "Course not found" });

    // Ensure only the course creator can delete it
    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to delete this course" });
    }

    await Course.findByIdAndDelete(id);
    res.json({ message: "🗑️ Course deleted successfully" });
  } catch (err) {
    console.error("❌ Error deleting course:", err);
    res.status(500).json({ error: err.message });
  }
});


export default router;
