import { writeFile } from "fs/promises";
import { docs } from "./docs.js";
import { embed } from "./embed.js";

const items = [];
for (const text of docs) {
  items.push({ text, vector: await embed(text) });
  console.log("embedded:", text.slice(0, 40));
}

await writeFile("vectors.json", JSON.stringify(items));
console.log(`\nSaved ${items.length} vectors to vectors.json`);