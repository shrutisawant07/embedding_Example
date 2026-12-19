import "dotenv/config";
import { readFile } from "fs/promises";
import { embed, cosine } from "./embed.js";

const items = JSON.parse(await readFile("chunks-para.json", "utf-8"));
const question = process.argv[2] || "can I get money back if I cancel two days before";

// 1. RETRIEVE: same search as before
const q = await embed(question);
const top = items
  .map(it => ({ text: it.text, score: cosine(q, it.vector) }))
  .sort((a, b) => b.score - a.score)
  .slice(0, 3);

const context = top.map((c, i) => `[${i + 1}] ${c.text}`).join("\n\n");

// 2. AUGMENT: put the chunks into the prompt
const prompt = `Answer the question using ONLY the context below.
If the answer is not in the context, say "I don't know based on the provided documents."
Mention which context number you used.

Context:
${context}

Question: ${question}`;

// 3. GENERATE: ask Gemini
const MODEL = "gemini-flash-latest"; // check AI Studio for a current model name
const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const res = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
  body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
});

const data = await res.json();
if (!data.candidates) {
  console.log("API error:", JSON.stringify(data, null, 2));
  process.exit(1);
}

console.log("Question:", question, "\n");
console.log("Retrieved chunks:");
top.forEach((c, i) => console.log(`  [${i + 1}] ${c.score.toFixed(2)}  ${c.text.slice(0, 60)}...`));
console.log("\nAnswer:\n" + data.candidates[0].content.parts[0].text);