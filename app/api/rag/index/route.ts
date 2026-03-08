import OpenAI from "openai";
import { ragStore, chunkText } from "@/lib/ragStore";
import fs from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY!,
});

export async function POST() {
  // 读取本地文件
  const filePath = path.join(process.cwd(), "data", "notes.md");
  const text = await fs.readFile(filePath, "utf-8");

  // 切块
  const chunks = chunkText(text, 900, 150);

  // 批量做 embeddings（更省时省钱）
  const embRes = await client.embeddings.create({
    model: "openai/text-embedding-3-small",
    input: chunks,
  });

  // 写入内存 store
  ragStore.length = 0;
  embRes.data.forEach((item, idx) => {
    ragStore.push({
      id: `chunk-${idx}`,
      text: chunks[idx],
      embedding: item.embedding as number[],
    });
  });

  return Response.json({
    ok: true,
    chunks: ragStore.length,
  });
}