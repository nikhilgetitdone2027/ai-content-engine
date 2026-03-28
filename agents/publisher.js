import { askAgent } from "../utils/llm.js";

/**
 * Publisher Agent: Converts reviewed content into platform-specific formats.
 * Expects state.reviewed.improved_article or state.draft to be present.
 */
export const publisher = async (state) => {
  try {
    // 1. Extract content with fallback and detailed logging
    const content =
      state.reviewed?.improved_article ||
      state.reviewed?.content || // Common alternative key
      state.draft;

    console.log("📤 Publisher: Received content for processing...");

    if (!content) {
      console.error("❌ Publisher Error: No content found in state.", state);
      throw new Error("Publisher failed — No content found in state (reviewed or draft).");
    }

    const instruction = `
      You are a publishing expert. 
      Convert the given content into exactly three formats: 
      1. A detailed Blog article
      2. A LinkedIn post
      3. A Twitter thread

      IMPORTANT: Return ONLY valid JSON. Do not include conversational text.
      Format:
      {
        "blog": "string",
        "linkedin": "string",
        "twitter": "string"
      }
    `;

    // 2. Get LLM response
    const rawResponse = await askAgent(instruction, content);

    if (!rawResponse) {
      throw new Error("Publisher failed — Empty response from LLM.");
    }

    // 3. Robust JSON Parsing (Handles Markdown code blocks like ```json ... ```)
    let formats;
    try {
      // Remove potential markdown wrappers
      const cleanJson = typeof rawResponse === 'string' 
        ? rawResponse.replace(/```json|```/g, "").trim() 
        : rawResponse;
      
      formats = typeof cleanJson === 'string' ? JSON.parse(cleanJson) : cleanJson;
    } catch (parseError) {
      console.error("❌ Publisher: Failed to parse LLM response as JSON:", rawResponse);
      throw new Error("Publisher failed — LLM returned invalid JSON format.");
    }

    // 4. Validate the required keys exist
    if (!formats.blog || !formats.linkedin) {
      throw new Error("Publisher failed — LLM response missing required JSON keys.");
    }

    console.log("✅ Publisher: Content formatted successfully.");

    // 5. Return the update to the state. 
    // In LangGraph, returning this object merges 'published' into the global state.
    return {
      published: formats
    };

  } catch (error) {
    console.error("💥 Critical Publisher Error:", error.message);
    // Throwing here allows the workflow/server to catch the failure
    throw error;
  }
};