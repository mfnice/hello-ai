import OpenAI from "openai";
import { ragStore, cosineSim } from "@/lib/ragStore";

export const runtime = "nodejs";

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY!,
});

export async function POST(req: Request) {
  const { question, topK = 4 } = await req.json();

  if (!question) return Response.json({ error: "Missing question" }, { status: 400 });
  if (ragStore.length === 0) {
    return Response.json({ error: "RAG index empty. Call /api/rag/index first." }, { status: 400 });
  }

  // 1) 问题 embedding
  const qEmbRes = await client.embeddings.create({
    model: "openai/text-embedding-3-small",
    input: question,
  });
  const q = qEmbRes.data[0].embedding as number[];

  // 2) 相似度检索 topK
  const scored = ragStore
    .map((c) => ({ c, score: cosineSim(q, c.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  const context = scored
    .map((x, i) => `【片段${i + 1} 相似度${x.score.toFixed(3)}】\n${x.c.text}`)
    .join("\n\n");

  // 3) 拼上下文让 Claude 回答
  const completion = await client.chat.completions.create({
    model: "anthropic/claude-3.5-sonnet",
    messages: [
      {
        role: "system",
        content:
          "你是知识库助手。只能根据给定的资料回答；资料不足就说“不确定/资料不足”，并说明缺什么信息。",
      },
      {
        role: "user",
        content: `资料如下：\n${context}\n\n问题：${question}\n\n请基于资料作答，并引用你用到的片段编号（如 片段1/片段2）。`,
      },
    ],
  });

  return Response.json({
    answer: completion.choices?.[0]?.message?.content ?? "",
    hits: scored.map((x) => ({ id: x.c.id, score: x.score })),
  });
}