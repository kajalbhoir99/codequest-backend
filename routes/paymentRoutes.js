// backend/routes/paymentRoutes.js
import express from "express";
import Stripe from "stripe";
import Course from "../models/Course.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// -------------------------------------
// CREATE CHECKOUT SESSION
// -------------------------------------
router.post("/create-checkout-session", verifyToken, async (req, res) => {
  try {
    const { courseId, courseTitle, price } = req.body;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: { name: courseTitle },
            unit_amount: price * 100,
          },
          quantity: 1,
        },
      ],
      success_url: `http://localhost:5173/payment-success?courseId=${courseId}`,
      cancel_url: `http://localhost:5173/student-dashboard`,
    });

    return res.json({ url: session.url });
  } catch (err) {
    console.error("Stripe error:", err);
    res.status(500).json({ message: "Payment failed", error: err.message });
  }
});

// -------------------------------------
// VERIFY PAYMENT → ENROLL STUDENT
// -------------------------------------
router.post("/verify-payment", verifyToken, async (req, res) => {
  try {
    const { courseId } = req.body;
    const studentId = req.user.id;

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: "Course not found" });

    if (!course.enrolledStudents.includes(studentId)) {
      course.enrolledStudents.push(studentId);
      await course.save();
    }

    res.json({ success: true, message: "Enrolled successfully after payment" });
  } catch (err) {
    console.error("Payment verify error:", err);
    res.status(500).json({ message: "Error verifying payment" });
  }
});

export default router;
