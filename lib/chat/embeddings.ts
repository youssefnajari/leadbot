import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

export async function createQueryEmbedding(question: string) {
  const result = await ai.models.embedContent({
    model: "gemini-embedding-001",
    contents: question,
    config: {
      taskType: "RETRIEVAL_QUERY",
      outputDimensionality: 768,
    },
  });

  const embedding = result.embeddings?.[0]?.values;

  if (!embedding || embedding.length !== 768) {
    throw new Error("Could not generate a valid question embedding");
  }

  return embedding;
}