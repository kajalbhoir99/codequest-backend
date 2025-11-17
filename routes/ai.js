import express from "express";
import OpenAI from "openai";

const router = express.Router();
const client = new OpenAI({ apiKey: process.env.OPENAI_KEY });

router.post("/generate", async (req, res) => {
  const { prompt } = req.body;
  try {
    const response = await client.responses.create({
      model: "gpt-4o-mini",
      input: prompt,
    });
    res.json({ reply: response.output[0].content[0].text });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
