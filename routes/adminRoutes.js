import express from "express";
import User from "../models/User.js";
import Course from "../models/Course.js";

const router = express.Router();

// ✅ Admin Dashboard Stats
router.get("/stats", async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ role: "student" });
    const totalInstructors = await User.countDocuments({ role: "instructor" });
    const totalCourses = await Course.countDocuments();

    res.json({
      totalUsers,
      totalStudents,
      totalInstructors,
      totalCourses,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching dashboard stats" });
  }
});
// ✅ Get all users
router.get("/users", async (req, res) => {
  try {
    const users = await User.find({}, { password: 0 }).sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching users" });
  }
});

// ✅ Promote student → instructor
router.put("/make-instructor/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.role === "instructor")
      return res.status(400).json({ message: "Already an instructor" });

    user.role = "instructor";
    await user.save();

    res.json({ message: "User promoted to instructor successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error promoting user" });
  }
});

// ✅ Delete user
router.delete("/users/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ message: "User deleted successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting user" });
  }
});
// ✅ Get all courses (for Admin Dashboard)
router.get("/courses", async (req, res) => {
  try {
    const courses = await Course.find()
      .populate("instructor", "name email")
      .populate("enrolledStudents", "name email");
    res.json(courses);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching courses" });
  }
});

// ✅ Delete a course by ID
router.delete("/courses/:id", async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: "Course deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting course" });
  }
});

// ✅ Update a course (Edit feature)
router.put("/courses/:id", async (req, res) => {
  try {
    const { title, description, category } = req.body;
    const updated = await Course.findByIdAndUpdate(
      req.params.id,
      { title, description, category },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating course" });
  }
});



export default router;
