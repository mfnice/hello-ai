"use client";
import { useState } from "react";

type Msg = { role: "user" | "assistant"; content: string };

export default function Page() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    const nextMessages: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: nextMessages }),
    });
const data = await res.json();
const raw = data.answer as string;

// 兜底清洗：去掉可能的代码块包裹
const clean = raw.replace(/```json|```/g, "").trim();
  
    setMessages([...nextMessages, { role: "assistant", content: clean || "" }]);
    setLoading(false);
  }

  return (
    <main style={{ maxWidth: 720, margin: "40px auto", padding: 16 }}>
      <h1>Claude via OpenRouter</h1>

      <div style={{ marginTop: 16 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ padding: 8, background: m.role === "user" ? "#eef" : "#efe", marginBottom: 8 }}>
            <b>{m.role}:</b> {m.content}
          </div>
        ))}
      </div>

      <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={4} style={{ width: "100%" }} />
      <button onClick={send} disabled={loading} style={{ marginTop: 12 }}>
        {loading ? "生成中..." : "发送"}
      </button>
    </main>
  );
}