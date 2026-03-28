import { askAgent } from "../utils/llm.js";

export const compliance = async (state) => {
  const instruction = `
You are a compliance and safety checker.

Check the content for:
- harmful or misleading claims
- inappropriate tone
- legal or ethical issues

Return JSON:
{
  "is_compliant": true,
  "issues": [],
  "fixed_content": ""
}
`;

  const result = await askAgent(instruction, state.reviewed);

  // If not compliant, replace content
  const finalContent = result.is_compliant
    ? state.reviewed
    : result.fixed_content;

  return {
    ...state,
    compliance: result,
    reviewed: finalContent
  };
};