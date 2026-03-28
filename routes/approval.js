import express from "express";
import { drafter } from "../agents/drafter.js";
import { reviewer } from "../agents/reviewer.js";
import { compliance } from "../agents/compliance.js";
import { saveFeedback } from "../db/feedbackStore.js";

const router = express.Router();

router.post("/approve", async (req, res) => {
  try {
    const { userId, topic, content, decision, feedback } = req.body;

    if (!userId || !decision) {
      return res.status(400).json({ error: "Missing fields" });
    }

    // 🔹 Save feedback always
    saveFeedback(userId, {
      topic,
      content,
      feedback,
      rating: decision
    });

    // ✅ If approved → done
    if (decision === "approve") {
      return res.json({
        message: "✅ Content approved and ready to publish",
        content
      });
    }

    // 🔥 If rejected → regenerate
    if (decision === "reject") {
      let state = {
        userId,
        topic,
        reviewed: content // previous content
      };

      state = await drafter(state);
      state = await reviewer(state);
      state = await compliance(state);

      return res.json({
        message: "🔁 Content regenerated",
        content: state.reviewed
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Approval flow failed" });
  }
});

export default router;