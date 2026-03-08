"use client";

import { useState } from "react";

type Hit = {
  id: string;
  score: number;
  text: string;
};

export default function RagPage() {
  const [question, setQuestion] = useState("RAG 是什么？");
  const [indexMsg, setIndexMsg] = useState("");
  const [answer, setAnswer] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [loadingIndex, setLoadingIndex] = useState(false);
  const [loadingAsk, setLoadingAsk] = useState(false);

  async function buildIndex() {
    setLoadingIndex(true);
    setIndexMsg("");
    setAnswer("");
    setHits([]);

    try {
      const res = await fetch("/api/rag/index", {
        method: "POST",
      });

      const data = await res.json();

      if (!res.ok) {
        setIndexMsg(data.error || "建立索引失败");
      } else {
        setIndexMsg(`索引完成，共 ${data.chunks} 个 chunks`);
      }
    } catch (err: any) {
      setIndexMsg(err?.message || "建立索引失败");
    } finally {
      setLoadingIndex(false);
    }
  }

  async function askQuestion() {
    setLoadingAsk(true);
    setAnswer("");
    setHits([]);

    try {
      const res = await fetch("/api/rag/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question,
          topK: 3,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setAnswer(data.error || "提问失败");
      } else {
        setAnswer(data.answer || "");
        setHits(data.hits || []);
      }
    } catch (err: any) {
      setAnswer(err?.message || "提问失败");
    } finally {
      setLoadingAsk(false);
    }
  }

  return (
    <main style={{ maxWidth: 900, margin: "40px auto", padding: 16 }}>
      <h1 style={{ fontSize: 28, fontWeight: 700 }}>最小 RAG Demo</h1>

      <div style={{ marginTop: 24 }}>
        <button
          onClick={buildIndex}
          disabled={loadingIndex}
          style={{ padding: "10px 16px", marginRight: 12 }}
        >
          {loadingIndex ? "建立索引中..." : "1. 建立索引"}
        </button>

        <span>{indexMsg}</span>
      </div>

      <div style={{ marginTop: 24 }}>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          rows={4}
          style={{ width: "100%", padding: 12 }}
        />
      </div>

      <div style={{ marginTop: 12 }}>
        <button
          onClick={askQuestion}
          disabled={loadingAsk}
          style={{ padding: "10px 16px" }}
        >
          {loadingAsk ? "提问中..." : "2. 提问"}
        </button>
      </div>

      <div
        style={{
          marginTop: 24,
          padding: 16,
          background: "#f6f6f6",
          borderRadius: 8,
        }}
      >
        <h2 style={{ fontSize: 20, fontWeight: 600 }}>回答</h2>
        <pre style={{ whiteSpace: "pre-wrap" }}>{answer}</pre>
      </div>

      <div style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600 }}>检索命中的 chunks</h2>
        {hits.map((hit) => (
          <div
            key={hit.id}
            style={{
              marginTop: 12,
              padding: 12,
              border: "1px solid #ddd",
              borderRadius: 8,
            }}
          >
            <div>
              <strong>{hit.id}</strong> | score={hit.score.toFixed(4)}
            </div>
            <pre style={{ whiteSpace: "pre-wrap", marginTop: 8 }}>
              {hit.text}
            </pre>
          </div>
        ))}
      </div>
    </main>
  );
}