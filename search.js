import { readFile } from "fs/promises";
import { embed, cosine } from "./embed.js";

const items = JSON.parse(await readFile("vectors.json", "utf-8"));

const THRESHOLD = 0.3; // tune this by testing, it is model-specific

async function search(query, topK = 3) {
  const q = await embed(query);
  return items
    .map(item => ({ text: item.text, score: cosine(q, item.vector) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

const query = process.argv[2] || "how do I change my password";
console.log(`Query: "${query}"\n`);

const results = await search(query);
results.forEach(r => console.log(r.score.toFixed(2), r.text));

if (results[0].score < THRESHOLD) {
  console.log("\n⚠ Best score is below threshold: answer is probably NOT in the documents.");
}