// backend/routes/studentRoutes.js
import express from "express";
import Course from "../models/Course.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// -------------------------------------
// ENROLL STUDENT TO COURSE
// -------------------------------------
router.post("/enroll/:id", verifyToken, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    if (course.enrolledStudents.includes(req.user.id)) {
      return res.status(400).json({ message: "Already enrolled" });
    }

    course.enrolledStudents.push(req.user.id);
    await course.save();

    res.json({ message: "Enrolled successfully", course });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------
// GET ALL ENROLLED COURSES + PROGRESS
// -------------------------------------
router.get("/my-courses", verifyToken, async (req, res) => {
  try {
    const courses = await Course.find({ enrolledStudents: req.user.id }).lean();

    const result = courses.map((course) => {
      const progressList = (course.progress || []).filter(
        (p) => p.student?.toString() === req.user.id
      );

      let percent = 0;
      if (progressList.length > 0) {
        const watched = progressList.reduce((s, p) => s + (p.watchedSeconds || 0), 0);
        const total = progressList.reduce((s, p) => s + (p.totalSeconds || 0), 0);
        if (total > 0) percent = Math.round((watched / total) * 100);
      }

      return {
        ...course,
        progressPercent: percent,
      };
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------
// UPDATE VIDEO WATCH PROGRESS
// -------------------------------------
router.post("/update-progress", verifyToken, async (req, res) => {
  try {
    const { courseId, videoIndex, watchedSeconds, totalSeconds } = req.body;
    const userId = req.user.id;

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: "Course not found" });

    if (!course.progress) course.progress = [];

    const existing = course.progress.find(
      (p) => p.student.toString() === userId && p.videoIndex === videoIndex
    );

    if (existing) {
      existing.watchedSeconds = watchedSeconds;
      existing.totalSeconds = totalSeconds;
    } else {
      course.progress.push({
        student: userId,
        videoIndex,
      watchedSeconds,
      totalSeconds,
    });
    }

    await course.save();
    res.json({ message: "Progress updated successfully" });
  } catch (err) {
    console.error("Progress update error:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
