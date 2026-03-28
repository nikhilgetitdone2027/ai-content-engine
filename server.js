import "dotenv/config"; // MUST be first

import express from "express";
import cors from "cors";
import fs from "fs";

import onboardRoutes from "./routes/onboard.js";
import feedbackRoutes from "./routes/feedback.js";
import approvalRoutes from "./routes/approval.js";

import { getEmbedding } from "./utils/embedding.js";
import { addDocument } from "./db/vectorStore.js";
import { runPipeline } from "./workflows/contentWorkflow.js";

const app = express();

// 🔹 Middleware
app.use(cors());
app.use(express.json());

// 🔹 Routes
app.use("/api", onboardRoutes);
app.use("/api", feedbackRoutes);
app.use("/api", approvalRoutes);

// 🔹 Debug check
if (!process.env.GEMINI_API_KEY) {
  console.error("❌ ERROR: GEMINI_API_KEY missing");
}

// 🔹 Load sample data
const loadData = () => {
  try {
    const raw = fs.readFileSync("./data/sampleDocs.json", "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("❌ Could not read sampleDocs.json:", err.message);
    return [];
  }
};

// 🔹 Initialize RAG (FIXED)
const initRAG = async () => {
  try {
    const data = loadData();

    for (const doc of data) {
      const emb = await getEmbedding(doc.text);

      // 👇 IMPORTANT FIX
      await addDocument("brand", "defaultUser", doc.text, emb);
    }

    console.log("✅ RAG Ready");
  } catch (err) {
    console.error("❌ RAG Initialization failed:", err.message);
  }
};

// 🔹 Generate API (FIXED)
app.post("/generate", async (req, res) => {
  try {
    console.log("📥 API HIT:", req.body);

    const { topic, userId } = req.body;

    if (!topic || !userId) {
      return res.status(400).json({
        error: "topic and userId are required"
      });
    }

    const result = await runPipeline({ topic, userId });

    console.log("✅ RESULT:", result);

    res.json(result);

  } catch (err) {
    console.error("❌ BACKEND ERROR:", err);

    res.status(500).json({
      error: err.message
    });
  }
});

// 🔹 Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  await initRAG();
});