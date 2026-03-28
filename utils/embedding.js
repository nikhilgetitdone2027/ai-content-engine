import { GoogleGenAI } from "@google/genai";

// If your API key is in GEMINI_API_KEY env var, this stays empty.
// Otherwise: const ai = new GoogleGenAI({ apiKey: process.env.YOUR_VAR });
const ai = new GoogleGenAI({});

export const getEmbedding = async (text) => {
  try {
    const res = await ai.models.embedContent({
      model: "gemini-embedding-001",
      contents: [text], // Best practice to pass as an array
    });

    // In @google/genai, the response contains an 'embeddings' array
    if (res.embeddings && res.embeddings.length > 0) {
      return res.embeddings[0].values;
    }
    
    throw new Error("No embeddings returned from the API.");
  } catch (error) {
    console.error("❌ Embedding failed:", error.message);
    throw error;
  }
};