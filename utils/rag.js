import { getEmbedding } from "./embedding.js";
import { similaritySearch } from "../db/vectorStore.js";

export const retrieveContext = async (query) => {
  const queryEmbedding = await getEmbedding(query);

  const docs = await similaritySearch(queryEmbedding);

  return docs.map(d => d.text).join("\n");
};