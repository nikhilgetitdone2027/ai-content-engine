import "dotenv/config"; // 👈 CRITICAL: Must be the first line
import express from "express";
import cors from "cors";
import fs from "fs";

// Now these can safely use process.env inside their logic
import { getEmbedding } from "./utils/embedding.js";
import { addDocument } from "./db/vectorStore.js";
import { runPipeline } from "./workflows/contentWorkflow.js";

const app = express();
app.use(cors());
app.use(express.json());

// 🔹 Debug check (Optional: remove once working)
if (!process.env.GEMINI_API_KEY) {
  console.error("❌ ERROR: GEMINI_API_KEY is not defined in .env file");
}

// 🔹 Load RAG data
const loadData = () => {
  try {
    const raw = fs.readFileSync("./data/sampleDocs.json", "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("❌ Could not read sampleDocs.json:", err.message);
    return [];
  }
};

// 🔹 Initialize RAG
const initRAG = async () => {
  try {
    const data = loadData();
    for (const doc of data) {
      const emb = await getEmbedding(doc.text);
      await addDocument(doc.text, emb);
    }
    console.log("✅ RAG Ready");
  } catch (err) {
    console.error("❌ RAG Initialization failed:", err.message);
  }
};

// 🔹 API Route
app.post("/generate", async (req, res) => {
  try {
    console.log("📥 API HIT:", req.body);

    const { topic } = req.body;

    const result = await runPipeline({ topic });

    console.log("✅ RESULT:", result);

    res.json(result);

  } catch (err) {
    console.error("❌ BACKEND ERROR FULL:", err); // 👈 IMPORTANT

    res.status(500).json({
      error: err.message,
      stack: err.stack
    });
  }
});

// 🔹 Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`🚀 Server starting on http://localhost:${PORT}`);
  await initRAG();
});