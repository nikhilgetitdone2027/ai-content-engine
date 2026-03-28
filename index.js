import readlineSync from "readline-sync";
import fs from "fs";

import { getEmbedding } from "./utils/embedding.js";
import { addDocument } from "./db/vectorStore.js";
import { runPipeline } from "./workflows/contentWorkflow.js";

// 🔹 Load sample docs
const loadData = () => {
  const raw = fs.readFileSync("./data/sampleDocs.json", "utf-8");
  return JSON.parse(raw);
};

// 🔹 Initialize RAG
const initializeRAG = async () => {
  console.log("⚡ Initializing RAG...\n");

  const data = loadData();

  for (const doc of data) {
    const embedding = await getEmbedding(doc.text);
    await addDocument(doc.text, embedding);
  }

  console.log("✅ RAG Ready\n");
};

// 🔹 Main CLI
const main = async () => {
  await initializeRAG();

  while (true) {
    const topic = readlineSync.question("👉 Enter topic (or 'exit'): ");

    if (topic.toLowerCase() === "exit") {
      console.log("👋 Exiting...");
      break;
    }

    console.log("\n🚀 Running AI Content Engine...\n");

    try {
      console.time("⏱ Pipeline Time");

      const result = await runPipeline({ topic });

      console.timeEnd("⏱ Pipeline Time");

      console.log("\n================ OUTPUT =================\n");

      if (!result) {
        console.log("❌ No output generated");
        continue;
      }

      // 📝 Blog
      console.log("📝 BLOG:\n");
      console.log(result.blog);

      // 💼 LinkedIn
      console.log("\n💼 LINKEDIN:\n");
      console.log(result.linkedin);

      // 🐦 Twitter
      console.log("\n🐦 TWITTER THREAD:\n");
      console.log(result.twitter);

      console.log("\n========================================\n");

    } catch (err) {
      console.error("❌ Error:", err.message);
    }
  }
};

// 🔹 Run app
main();