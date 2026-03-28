import 'dotenv/config';

import { GoogleGenAI } from "@google/genai";
import { safeParseJSON } from "./parser.js";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

export const askAgent = async (instruction, input) => {
  const prompt = `
${instruction}

INPUT:
${typeof input === "string" ? input : JSON.stringify(input)}

STRICT RULES:
- Return ONLY JSON
- No explanation
- No markdown
- No text before/after JSON
`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview", // ✅ keep your model
    contents: prompt,
  });

  let text = response.text;

  console.log("🤖 RAW LLM RESPONSE:", text);

  // 🔥 CLEAN JSON (IMPORTANT FIX)
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");

  if (start !== -1 && end !== -1) {
    text = text.slice(start, end + 1);
  }

  console.log("🧹 CLEANED JSON:", text);

  const parsed = safeParseJSON(text);

  if (!parsed) {
    throw new Error("Invalid JSON from LLM");
  }

  return parsed;
};