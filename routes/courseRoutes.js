import express from "express";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import Course from "../models/Course.js";

const router = express.Router();

// ✅ Middleware to verify token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (error) {
    res.status(403).json({ message: "Invalid or expired token" });
  }
};

// ✅ Enroll in a course
router.post("/enroll", verifyToken, async (req, res) => {
  try {
    const { courseTitle } = req.body;
    const user = await User.findById(req.userId);

    if (!user) return res.status(404).json({ message: "User not found" });

    // Prevent duplicate enrollments
    if (user.enrolledCourses?.includes(courseTitle)) {
      return res.status(400).json({ message: "Already enrolled in this course" });
    }

    // Add new course
    user.enrolledCourses = [...(user.enrolledCourses || []), courseTitle];
    await user.save();

    res.json({ message: "Course enrolled successfully", courses: user.enrolledCourses });
  } catch (err) {
    console.error("Enroll error:", err);
    res.status(500).json({ message: "Something went wrong" });
  }
});
router.get("/", async (req, res) => {
  try {
    const courses = await Course.find().populate("instructor", "name email");
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
