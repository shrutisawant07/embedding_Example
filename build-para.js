import { readFile, writeFile } from "fs/promises";
import { chunkParagraphs } from "./chunk.js";
import { embed } from "./embed.js";

const maxWords = Number(process.argv[2]) || 80;

const text = await readFile("sample.txt", "utf-8");
const chunks = chunkParagraphs(text, maxWords);

console.log(`Paragraph chunking (max ${maxWords} words) → ${chunks.length} chunks\n`);

const items = [];
for (let i = 0; i < chunks.length; i++) {
  const words = chunks[i].split(" ").length;
  items.push({ id: i, text: chunks[i], vector: await embed(chunks[i]) });
  console.log(`chunk ${i} (${words} words): ${chunks[i].slice(0, 70)}...`);
}

await writeFile("chunks-para.json", JSON.stringify(items));
console.log("\nSaved chunks-para.json");