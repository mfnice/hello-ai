// lib/ragStore.ts
export type Chunk = { id: string; text: string; embedding: number[] };

declare global {
  // eslint-disable-next-line no-var
  var __RAG_STORE__: Chunk[] | undefined;
}

export const ragStore: Chunk[] = globalThis.__RAG_STORE__ ?? [];
globalThis.__RAG_STORE__ = ragStore;

export function cosineSim(a: number[], b: number[]) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-12);
}

export function chunkText(text: string, chunkSize = 800, overlap = 120) {
  const chunks: string[] = [];
  let i = 0;
  while (i < text.length) {
    const end = Math.min(text.length, i + chunkSize);
    chunks.push(text.slice(i, end));
    i = end - overlap;
    if (i < 0) i = 0;
    if (end === text.length) break;
  }
  return chunks;
}