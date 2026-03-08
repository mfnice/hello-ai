// app/api/rag/ask/route.ts

import OpenAI from "openai";
import { cosineSim, ragStore } from "@/lib/ragStore";

export const runtime = "nodejs";

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY!,
});

export async function POST(req: Request) {
  try {
    if (!process.env.OPENROUTER_API_KEY) {
      return Response.json(
        { error: "Missing OPENROUTER_API_KEY" },
        { status: 500 }
      );
    }

    if (ragStore.length === 0) {
      return Response.json(
        { error: "RAG index is empty. Please build index first." },
        { status: 400 }
      );
    }

    const { question, topK = 3 } = await req.json();

    if (!question || typeof question !== "string") {
      return Response.json(
        { error: "Missing question" },
        { status: 400 }
      );
    }

    const qEmbRes = await client.embeddings.create({
      model: "openai/text-embedding-3-small",
      input: question,
    });

    const qEmbedding = qEmbRes.data[0].embedding as number[];

    const scored = ragStore
      .map((chunk) => ({
        ...chunk,
        score: cosineSim(qEmbedding, chunk.embedding),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);

    const context = scored
      .map(
        (item, idx) =>
          `【片段${idx + 1} | ${item.id} | score=${item.score.toFixed(4)}】\n${item.text}`
      )
      .join("\n\n");

    const completion = await client.chat.completions.create({
      model: "anthropic/claude-3.5-sonnet",
      messages: [
        {
          role: "system",
          content:
            "你是一个知识库问答助手。请严格基于提供的资料回答。如果资料不足，请明确说“资料不足”。回答尽量简洁，并引用片段编号。",
        },
        {
          role: "user",
          content: `资料如下：

${context}

问题：${question}

请基于资料回答，并在回答中引用你使用的片段编号。`,
        },
      ],
    });

    const answer = completion.choices?.[0]?.message?.content ?? "";

    return Response.json({
      answer,
      hits: scored.map((item) => ({
        id: item.id,
        score: item.score,
        text: item.text,
      })),
    });
  } catch (err: any) {
    console.error("RAG ask error:", err);
    return Response.json(
      {
        error: "Failed to answer",
        message: err?.message ?? String(err),
      },
      { status: 500 }
    );
  }
}