import { pipeline } from "@huggingface/transformers";

const embedder = await pipeline(
  "feature-extraction",
  "Xenova/paraphrase-multilingual-MiniLM-L12-v2",
  { dtype: "q8" }
);

const embed = async (text) =>
  Array.from((await embedder(text, { pooling: "mean", normalize: true })).data);

// normalized vectors, so dot product = cosine similarity
const cosine = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);

const sentences = [
  "I love pizza",
  "Pizza is my favorite food",
  "The stock market crashed today",
  "Shares fell sharply on Wall Street",
  "मला पिझ्झा आवडतो",              // Marathi: I like pizza
  "शेअर बाजार आज कोसळला",          // Marathi: the stock market crashed today
];

const vectors = [];
for (const s of sentences) vectors.push(await embed(s));

console.log("Dimensions:", vectors[0].length);

console.log("\nSimilarity matrix:");
vectors.forEach((v, i) =>
  console.log(vectors.map(w => cosine(v, w).toFixed(2)).join("  "), " ", sentences[i])
);

// Cross-language search: Marathi query, English documents
const query = "मला पिझ्झा आवडतो";
const q = await embed(query);
console.log(`\nQuery: "${query}"`);
sentences
  .map((s, i) => ({ s, score: cosine(q, vectors[i]) }))
  .sort((a, b) => b.score - a.score)
  .forEach(r => console.log(r.score.toFixed(2), r.s));