# 🔍 Semantic Course Search

**Search by meaning, not by keywords.**

A production-ready semantic search engine built with the Gemini API and vanilla JavaScript. Ask questions in natural language and get relevant results from a knowledge base of 34 IT course topics — even when your words don't exactly match the source material.

**Live Demo:** https://semantic-search-ruby.vercel.app

---

## ✨ How It Works

```
User Query → Gemini Embedding API → Vector (768 numbers)
                                            ↓
Knowledge Base → Pre-computed Embeddings → Cosine Similarity
                                            ↓
                              Rank by Score → Top 6 Results
```

### 1. Vector Embeddings
Every piece of text gets converted into a vector — a list of 768 numbers that represents its meaning. Similar texts produce similar vectors. "FastAPI" and "Python web framework" end up close together in vector space, even though they share no keywords.

### 2. Cosine Similarity
We measure the angle between the query vector and each document vector. A score of 1.0 means identical meaning. 0.0 means unrelated. Results above 25% relevance are returned.

### 3. No Expensive Infrastructure
- **Free Gemini API** — up to 1,500 embedding requests per day
- **In-memory vector search** — no Pinecone, no pgvector, no database needed
- **Serverless deployment** — runs on Vercel free tier

---

## 🏗 Architecture

| Layer | Technology | File |
|-------|-----------|------|
| **Frontend** | Pure HTML/CSS/JS | `index.html` |
| **API** | Vercel Serverless Function | `api/semantic.mjs` |
| **Embeddings** | Gemini 2.5 Flash Lite | REST API call |
| **Vector Search** | JavaScript cosine similarity | In-memory |
| **Knowledge Base** | 34 pre-defined course chunks | Hardcoded in API |

---

## 🚀 Run Locally

```bash
# 1. Clone the repo
git clone https://github.com/RibaldzZ/semantic-search
cd semantic-search

# 2. Set your Gemini API key
# Get one at https://aistudio.google.com/app/apikey
export GEMINI_API_KEY="your-api-key-here"

# 3. Serve locally
npx serve .            # Frontend at http://localhost:3000
# OR deploy to Vercel
npx vercel deploy --prod
```

---

## 📡 API Reference

### `POST /api/semantic`

**Request:**
```json
{
  "query": "How do PWAs work offline?"
}
```

**Response:**
```json
{
  "query": "How do PWAs work offline?",
  "totalChunks": 34,
  "resultCount": 4,
  "results": [
    {
      "id": 24,
      "topic": "PWA",
      "text": "Service Workers are JavaScript files that run...",
      "relevance": 0.89
    }
  ]
}
```

---

## 🧠 Knowledge Base Topics

| Topic | Chunks | Description |
|-------|--------|-------------|
| Python | 5 | Variables, data structures, functions |
| FastAPI | 3 | Web framework, routes, Pydantic |
| HTML/CSS/JS | 5 | Web development fundamentals |
| Databases | 5 | SQL, NoSQL, indexing, JOINs |
| Git | 4 | Version control, branching, PRs |
| PWA | 4 | Service Workers, Cache API, offline |
| AI/ML | 4 | Embeddings, LLMs, RAG |
| Deployment | 4 | Vercel, Render, CORS, env vars |

---

## 📺 Tutorial Video

Watch the full walkthrough on YouTube:
[Build Your Own AI Semantic Search Engine](https://youtu.be/)

Covers:
- Why keyword search fails with natural language
- What vector embeddings are and how they work
- Cosine similarity — the math behind semantic search
- Full code walkthrough + live demo
- Real-world applications for capstones and beyond

---

## 🛠 Built With

- **Gemini API** — Free embedding model
- **Vercel** — Serverless deployment
- **Vanilla JS** — Zero framework dependencies
- **Pillow + FFmpeg** — Video production pipeline
- **Edge-TTS** — AI voiceover (Igrix / Guy US)

---

## 👨‍🏫 About the Author

Built by **RibaldzZ** — IT Professor & Developer.
Creating free educational tools and tutorials for Filipino IT students.

- Portfolio: https://ribaldzz.vercel.app
- YouTube: https://youtube.com/@ribaldzz

---

## 📄 License

MIT — Free to use, modify, and share.
