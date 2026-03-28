import { askAgent } from "../utils/llm.js";

export const reviewer = async (state) => {
  const instruction = `
Improve the content and give a quality score (1-10).

Return JSON:
{
  "improved_article": "",
  "score": 0
}
`;

  const reviewed = await askAgent(instruction, state.draft);

  return {
    ...state,
    reviewed
  };
};