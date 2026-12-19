// Splits text into chunks of `size` words, where each chunk
// repeats the last `overlap` words of the previous one.
export function chunkWords(text, size = 60, overlap = 10) {
  const words = text.split(/\s+/).filter(Boolean);
  const step = size - overlap;
  const chunks = [];

  for (let start = 0; start < words.length; start += step) {
    chunks.push(words.slice(start, start + size).join(" "));
    if (start + size >= words.length) break; // last chunk reached the end
  }
  return chunks;
}
// Splits on blank lines (paragraphs). Very short paragraphs (like a title)
// are merged into the next one. Paragraphs longer than maxWords are split
// at sentence boundaries, never in the middle of a sentence.
export function chunkParagraphs(text, maxWords = 80, minWords = 8) {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map(p => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const chunks = [];
  let carry = "";

  for (const p of paragraphs) {
    const para = carry ? carry + " " + p : p;
    carry = "";
    const count = para.split(" ").length;

    if (count < minWords) { carry = para; continue; }       // too short: merge into next
    if (count <= maxWords) { chunks.push(para); continue; } // just right

    // Too long: group whole sentences until maxWords is reached
    const sentences = para.split(/(?<=[.!?])\s+/);
    let current = "";
    for (const s of sentences) {
      const combined = current ? current + " " + s : s;
      if (current && combined.split(" ").length > maxWords) {
        chunks.push(current);
        current = s;
      } else {
        current = combined;
      }
    }
    if (current) chunks.push(current);
  }

  if (carry) chunks.push(carry);
  return chunks;
}