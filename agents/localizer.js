import { askAgent } from "../utils/llm.js";

export const localizer = async (content, language = "Hindi") => {
  const instruction = `
Translate content into ${language}.

Return JSON:
{
  "translated": ""
}
`;

  return await askAgent(instruction, content);
};