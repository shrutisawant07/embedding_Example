import { readFile, writeFile } from "fs/promises";
import { chunkWords } from "./chunk.js";
import { embed } from "./embed.js";

const size = Number(process.argv[2]) || 60;
const overlap = Number(process.argv[3]) || 10;

const text = await readFile("sample.txt", "utf-8");
const chunks = chunkWords(text, size, overlap);

console.log(`Size ${size}, overlap ${overlap} → ${chunks.length} chunks\n`);

const items = [];
for (let i = 0; i < chunks.length; i++) {
  items.push({ id: i, text: chunks[i], vector: await embed(chunks[i]) });
  console.log(`chunk ${i}: ${chunks[i].slice(0, 70)}...`);
}

await writeFile(`chunks-${size}.json`, JSON.stringify(items));
console.log(`\nSaved chunks-${size}.json`);