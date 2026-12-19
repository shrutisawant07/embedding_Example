import { readFile } from "fs/promises";
import { embed, cosine } from "./embed.js";

const query = process.argv[2] || "how long do refunds take";
const size = process.argv[3] || 30;

const items = JSON.parse(await readFile(`chunks-${size}.json`, "utf-8"));
const q = await embed(query);

const results = items
  .map(it => ({ id: it.id, text: it.text, score: cosine(q, it.vector) }))
  .sort((a, b) => b.score - a.score)
  .slice(0, 3);

console.log(`Query: "${query}"  (chunk size ${size})\n`);
results.forEach(r => console.log(`${r.score.toFixed(2)}  [chunk ${r.id}]  ${r.text}\n`));