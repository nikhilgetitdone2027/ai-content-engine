import { askAgent } from "../utils/llm.js";
import { retrieveContext } from "../utils/rag.js";

export const drafter = async (state) => {
  const topic = state.topic;

  const knowledge = await retrieveContext(topic);

  const instruction = `
You are a content writer.

Use this knowledge:
${knowledge}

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