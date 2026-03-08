# RAG 学习笔记

RAG 是 Retrieval-Augmented Generation，中文叫检索增强生成。

RAG 的核心流程是：
1. 把文档切块
2. 对每个 chunk 做 embedding
3. 把向量存起来
4. 用户提问时，对问题做 embedding
5. 找到最相关的 chunks
6. 把 chunks 作为上下文交给 LLM 回答

Embedding 是把文本变成向量，用于语义搜索。

Top-K 是指检索时返回最相关的 K 个文本片段。
Top-K 太小可能导致信息不足，Top-K 太大可能导致噪声过多。

Chunk size 会影响 RAG 质量。
太小会导致语义不完整，太大会导致检索不精准。