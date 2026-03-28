import fs from "fs";
import { createRequire } from 'module';

import { getEmbedding } from "./embedding.js";
import { addDocument } from "../db/vectorStore.js";



const require = createRequire(import.meta.url);
const pdf = require('pdf-parse');
// 🔹 Split text into chunks
const chunkText = (text, chunkSize = 300) => {
  const words = text.split(" ");
  const chunks = [];

  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push(words.slice(i, i + chunkSize).join(" "));
  }

  return chunks;
};

// 🔹 Process TEXT (brand/compliance)
export const processText = async (type, userId, text) => {
  const chunks = chunkText(text);

  for (const chunk of chunks) {
    const embedding = await getEmbedding(chunk);

    await addDocument(type, userId, chunk, embedding);
  }

  console.log(`✅ ${type} text processed for user: ${userId}`);
};

// 🔹 Process PDF (brand/compliance)
export const processPDF = async (type, userId, filePath) => {
  const dataBuffer = fs.readFileSync(filePath);
  const data = await pdf(dataBuffer);

  await processText(type, userId, data.text);
};