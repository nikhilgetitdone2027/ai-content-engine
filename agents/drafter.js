import { askAgent } from "../utils/llm.js";
import { retrieveContext } from "../utils/rag.js";
import { getFeedback } from "../db/feedbackStore.js";

export const drafter = async (state) => {
  const { topic, userId } = state;

  const pastFeedback = getFeedback(userId) || [];

  const feedbackSummary = pastFeedback
    .slice(-5)
    .map((f, i) => `Feedback ${i + 1}: ${f.feedback}`)
    .join("\n");

  // 🔥 Fetch RAG contexts
  const brandContext = await retrieveContext("brand", userId, topic);
  const complianceContext = await retrieveContext("compliance", userId, topic);

  const brandContextSafe =
    brandContext || "No specific brand guidelines provided.";

  const complianceContextSafe =
    complianceContext || "Follow general safe and ethical guidelines.";

  const instruction = `
You are a professional content writer.

User preferences based on past feedback:
${feedbackSummary || "No previous feedback"}

Use the BRAND GUIDELINES:
${brandContextSafe}

Follow these COMPLIANCE RULES strictly:
${complianceContextSafe}

Write content on the topic: "${topic}"

${state.reviewed ? "Improve previous draft based on feedback." : ""}

Return JSON:
{
  "title": "",
  "introduction": "",
  "sections": [],
  "conclusion": ""
}
`;

  const draft = await askAgent(instruction, topic);

  return {
    ...state,
    draft
  };
};