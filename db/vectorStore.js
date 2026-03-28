import { Pinecone } from "@pinecone-database/pinecone";

// 🔹 Initialize Pinecone
const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY
});

// 🔹 Index name (create this in Pinecone dashboard)
const index = pc.index(process.env.PINECONE_INDEX);

// 🔹 Add document (store embedding)
export const addDocument = async (type, userId, text, embedding) => {
  await index.upsert([
    {
      id: `${type}-${userId}-${Date.now()}`,
      values: embedding,
      metadata: {
        text,
        type,
        userId
      }
    }
  ]);
};

// 🔹 Search similar documents
export const similaritySearch = async (
  type,
  userId,
  queryEmbedding,
  topK = 3
) => {
  const result = await index.query({
    vector: queryEmbedding,
    topK,
    includeMetadata: true,
    filter: {
      type: { $eq: type },
      userId: { $eq: userId }
    }
  });

  return result.matches.map(match => ({
    text: match.metadata.text,
    score: match.score
  }));
};