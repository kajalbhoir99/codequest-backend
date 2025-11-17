import express from "express";
import jwt from "jsonwebtoken";
import Course from "../models/Course.js";
import User from "../models/User.js";

const router = express.Router();

// ✅ Middleware: check token
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Unauthorized" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ message: "Invalid token" });
  }
};

// ✅ Enroll student in a course
router.post("/enroll", authMiddleware, async (req, res) => {
  try {
    const { courseTitle } = req.body;

    // find the course
    const course = await Course.findOne({ title: courseTitle });
    if (!course) return res.status(404).json({ message: "Course not found" });

    // only students can enroll
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Only students can enroll" });
    }

    // check if already enrolled
    if (course.enrolledStudents.includes(req.user.id)) {
      return res.status(400).json({ message: "Already enrolled in this course" });
    }

    // enroll student
    course.enrolledStudents.push(req.user.id);
    await course.save();

    res.json({ message: "Enrolled successfully!" });
  } catch (err) {
    res.status(500).json({ message: "Enrollment failed" });
  }
});

// ✅ Get enrolled courses for a student
router.get("/my-courses", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Only students can view this" });
    }

    const courses = await Course.find({ enrolledStudents: req.user.id });
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: "Error fetching enrolled courses" });
  }
});

export default router;
