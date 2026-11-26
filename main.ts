/**
 * One Line of Earned Pride — writes the entry text to entry.txt.
 *
 * The line is a plain string literal: one sentence pair, 143 ASCII characters.
 * ASCII is deliberate, so byte length equals character length and the
 * fewer-bytes tie-break costs nothing.
 */

import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** The entry: one line, 1..240 characters, not only white space. */
const LINE =
  "For years he only mouthed the hymns from the back pew. Tonight he sang the descant, and the organist lifted his foot off the pedal to hear him.";

/** Longest text the round's gate accepts. */
const MAX_CHARS = 240;

/** The round's gate: 1..240 characters, UTF-8, not only white space. */
function gateProblem(text: string): string | null {
  if (typeof text !== "string") return "not a string";
  if (text.length === 0) return "empty";
  const chars = [...text].length;
  if (chars > MAX_CHARS) return `${chars} characters, over the ${MAX_CHARS} cap`;
  if (text.trim().length === 0) return "only white space";
  if (!Buffer.from(text, "utf8").equals(Buffer.from(text.normalize("NFC"), "utf8"))) {
    return "not well-formed NFC text";
  }
  // One line: no control characters at all, so no newline can split it and
  // no stray tab can pad it.
  if (/[\u0000-\u001f\u007f]/.test(text)) return "carries a control character";
  // The line is ASCII on purpose: bytes then equal characters, so the
  // fewer-bytes tie-break is not spent on encoding overhead.
  if (Buffer.byteLength(text, "utf8") !== chars) {
    return "not ASCII, so bytes and characters differ";
  }
  return null;
}

function main(): void {
  const problem = gateProblem(LINE);
  if (problem !== null) {
    throw new Error(`the entry fails the gate: ${problem}`);
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");

  // No trailing newline: the file is exactly the line.
  writeFileSync(outPath, LINE, { encoding: "utf8" });

  // Read the bytes back and hold them to the same gate, so a write that
  // silently changed the text fails here rather than at the scorer.
  const written = readFileSync(outPath);
  if (!written.equals(Buffer.from(LINE, "utf8"))) {
    throw new Error("the bytes on disk are not the bytes of the line");
  }
  const readBack = written.toString("utf8");
  const readProblem = gateProblem(readBack);
  if (readProblem !== null) {
    throw new Error(`the file on disk fails the gate: ${readProblem}`);
  }
}

main();
