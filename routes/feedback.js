import express from "express";
import { saveFeedback } from "../db/feedbackStore.js";

const router = express.Router();

router.post("/feedback", async (req, res) => {
  try {
    const { userId, topic, content, feedback, rating } = req.body;

    if (!userId) {
      return res.status(400).json({ error: "userId required" });
    }

    saveFeedback(userId, {
      topic,
      content,
      feedback,
      rating
    });

    res.json({ message: "✅ Feedback saved" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save feedback" });
  }
});

export default router;