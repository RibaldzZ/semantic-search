/**
 * ARISE! Semantic Course Search — Live Demo API
 * Vercel serverless function — Gemini embeddings + cosine similarity
 *
 * POST /api/semantic-search
 * Body: { query: "What is FastAPI?" }
 *
 * Requires: GEMINI_API_KEY environment variable in Vercel
 */

const GEMINI_MODEL = "gemini-2.5-flash-lite";
const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

// ─── Course Knowledge Base ─────────────────────────────────────
// Real content from our IT Summer courses — structured as searchable chunks
const COURSE_CHUNKS = [
  // ── Python / FastAPI ──
  { id: 1, topic: "Python", text: "Python is a high-level programming language used for web development, data analysis, AI, and automation. It emphasizes readability and simplicity." },
  { id: 2, topic: "FastAPI", text: "FastAPI is a modern Python web framework for building APIs. It uses Python type hints, async/await, and automatically generates OpenAPI/Swagger docs." },
  { id: 3, topic: "FastAPI", text: "FastAPI supports automatic request validation through Pydantic models. You define data schemas with Python type hints and FastAPI validates, serializes, and documents them." },
  { id: 4, topic: "Python", text: "Python variables do not require explicit type declarations. The interpreter infers types at runtime, making it dynamically typed." },
  { id: 5, topic: "Python", text: "Python lists, dictionaries, and sets are built-in data structures. Lists are ordered and mutable, dictionaries store key-value pairs, and sets store unique elements." },
  { id: 6, topic: "FastAPI", text: "Path parameters in FastAPI are defined directly in the URL route like /items/{item_id}. Query parameters are optional and passed via ?key=value syntax." },
  { id: 7, topic: "Python", text: "Python functions are defined with the def keyword. They can accept parameters and return values. Lambda functions are anonymous one-line functions." },
  { id: 8, topic: "AI", text: "Gemini API provides access to Google's large language models. It supports text generation, embeddings, vision, and multi-turn conversations." },

  // ── Web Development ──
  { id: 9, topic: "HTML", text: "HTML (HyperText Markup Language) structures web content using tags like <div>, <p>, <h1>, and <a>. It forms the skeleton of every webpage." },
  { id: 10, topic: "CSS", text: "CSS (Cascading Style Sheets) controls the visual presentation of HTML elements. It handles colors, layout, fonts, animations, and responsive design." },
  { id: 11, topic: "JavaScript", text: "JavaScript adds interactivity to web pages. It runs in the browser and can manipulate the DOM, handle events, fetch data from APIs, and control multimedia." },
  { id: 12, topic: "JavaScript", text: "The DOM (Document Object Model) is a programming interface for HTML documents. JavaScript can access and modify DOM elements to create dynamic web experiences." },
  { id: 13, topic: "JavaScript", text: "Async JavaScript uses callbacks, promises, and async/await to handle asynchronous operations like API calls, file reading, and timers without blocking the main thread." },

  // ── Databases ──
  { id: 14, topic: "Databases", text: "Relational databases like PostgreSQL store data in tables with rows and columns. They use SQL (Structured Query Language) for querying and manipulation." },
  { id: 15, topic: "Databases", text: "NoSQL databases like MongoDB store data in flexible, document-oriented formats. They are schema-less and scale horizontally for large datasets." },
  { id: 16, topic: "Databases", text: "SQL (Structured Query Language) is used to create, read, update, and delete data in relational databases. Common commands include SELECT, INSERT, UPDATE, and DELETE." },
  { id: 17, topic: "Databases", text: "Indexes in databases speed up data retrieval. They work like a book's index — instead of scanning every row, the database uses the index to find data directly." },
  { id: 18, topic: "Databases", text: "A JOIN in SQL combines rows from two or more tables based on a related column. INNER JOIN returns matching rows, LEFT JOIN returns all rows from the left table." },

  // ── Git & GitHub ──
  { id: 19, topic: "Git", text: "Git is a distributed version control system that tracks changes in source code. It allows multiple developers to collaborate on the same project without conflicts." },
  { id: 20, topic: "Git", text: "Git branches allow developers to work on features independently. The main branch typically contains stable code while feature branches isolate new development." },
  { id: 21, topic: "Git", text: "A pull request (PR) is a GitHub feature that lets developers propose changes to a codebase. Team members review the code, discuss improvements, and merge approved changes." },
  { id: 22, topic: "Git", text: "git init creates a new Git repository. git add stages changes, and git commit saves them to the local repository with a message describing what changed." },

  // ── PWA & Modern Web ──
  { id: 23, topic: "PWA", text: "Progressive Web Apps (PWAs) are web applications that can be installed on a user's device. They work offline, load quickly, and can access device features like push notifications." },
  { id: 24, topic: "PWA", text: "Service Workers are JavaScript files that run in the background, intercepting network requests and serving cached content. They enable offline functionality in PWAs." },
  { id: 25, topic: "PWA", text: "The Cache API combined with Service Workers allows PWAs to store website assets locally. Users can access the app even without an internet connection." },
  { id: 26, topic: "PWA", text: "The manifest.json file tells the browser how your PWA should behave when installed. It defines the app name, icons, theme color, and display mode (fullscreen, standalone, etc.)." },

  // ── Ai / Machine Learning ──
  { id: 27, topic: "AI", text: "Machine Learning is a subset of AI where computers learn patterns from data without being explicitly programmed. Common types include supervised, unsupervised, and reinforcement learning." },
  { id: 28, topic: "AI", text: "Large Language Models (LLMs) like GPT and Gemini are trained on massive text datasets. They can generate human-like text, answer questions, translate languages, and write code." },
  { id: 29, topic: "AI", text: "Vector embeddings convert text into numerical representations. Similar texts produce similar vectors, enabling semantic search — finding content by meaning rather than exact keywords." },
  { id: 30, topic: "AI", text: "RAG (Retrieval-Augmented Generation) combines search with LLMs. The model first retrieves relevant documents, then generates an answer based on that context." },

  // ── Deployment / DevOps ──
  { id: 31, topic: "Deployment", text: "Vercel is a cloud platform that deploys frontend applications and serverless functions. It integrates with Git repositories and automatically deploys on every push." },
  { id: 32, topic: "Deployment", text: "Render is a cloud platform for hosting full-stack applications including Python, Node.js, and Docker containers. It supports PostgreSQL databases and cron jobs." },
  { id: 33, topic: "Deployment", text: "Environment variables store configuration values like API keys, database URLs, and secret tokens. They are kept outside the codebase for security." },
  { id: 34, topic: "Deployment", text: "CORS (Cross-Origin Resource Sharing) is a security mechanism that controls which domains can access your API. FastAPI handles CORS through middleware configuration." },
];

// Pre-compute embeddings at cold start
let EMBEDDINGS_CACHE = null;

async function getEmbedding(text, apiKey) {
  const url = `${GEMINI_API_BASE}/${GEMINI_MODEL}:embedContent?key=${apiKey}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: `models/${GEMINI_MODEL}`,
      content: { parts: [{ text }] },
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Gemini embedding error (${response.status}): ${err}`);
  }

  const data = await response.json();
  return data.embedding.values;
}

function cosineSimilarity(vecA, vecB) {
  let dot = 0, magA = 0, magB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    magA += vecA[i] * vecA[i];
    magB += vecB[i] * vecB[i];
  }
  const magnitude = Math.sqrt(magA) * Math.sqrt(magB);
  return magnitude === 0 ? 0 : dot / magnitude;
}

async function buildEmbeddingsCache(apiKey) {
  const texts = COURSE_CHUNKS.map(c => c.text);
  // Embed in batches of 5
  const allEmbeddings = [];
  for (let i = 0; i < texts.length; i += 5) {
    const batch = texts.slice(i, i + 5);
    const batchResults = await Promise.all(batch.map(t => getEmbedding(t, apiKey)));
    allEmbeddings.push(...batchResults);
  }
  return allEmbeddings;
}

export default async function handler(req, res) {
  // Handle CORS
  const origin = req.headers.origin || "*";
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { query } = req.body || {};
    if (!query || typeof query !== "string" || query.trim().length === 0) {
      return res.status(400).json({ error: "query is required" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "GEMINI_API_KEY not configured" });
    }

    // Step 1: Embed the query
    const queryEmbedding = await getEmbedding(query, apiKey);

    // Step 2: Build or use cached course embeddings
    if (!EMBEDDINGS_CACHE) {
      EMBEDDINGS_CACHE = await buildEmbeddingsCache(apiKey);
    }

    // Step 3: Compute cosine similarity against all chunks
    const results = COURSE_CHUNKS.map((chunk, i) => ({
      ...chunk,
      relevance: cosineSimilarity(queryEmbedding, EMBEDDINGS_CACHE[i]),
    }));

    // Step 4: Sort by relevance (highest first), return top 6
    results.sort((a, b) => b.relevance - a.relevance);
    const topResults = results.slice(0, 6).filter(r => r.relevance > 0.25);

    return res.status(200).json({
      query,
      totalChunks: COURSE_CHUNKS.length,
      results: topResults,
      resultCount: topResults.length,
    });
  } catch (error) {
    console.error("Semantic search error:", error);
    return res.status(500).json({
      error: "Search failed",
      message: error.message,
    });
  }
}
