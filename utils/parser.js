export const safeParseJSON = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    const clean = text.match(/\{[\s\S]*\}/)?.[0];
    return clean ? JSON.parse(clean) : null;
  }
};