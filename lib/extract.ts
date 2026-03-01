// Extracts raw text from PDF or DOCX buffers
import { Block } from "./types";
import { v4 as uuidv4 } from "uuid";
import path from "path";

/**
 * Convert raw text lines into Block array.
 * Heuristic: short lines (<60 chars) at the top become headings.
 */
export function textToBlocks(text: string): Block[] {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  return lines.map((line, i) => ({
    id: uuidv4(),
    type: i === 0 || line.length < 60 ? "heading" : "paragraph",
    text: line,
    alignment: "left",
  }));
}

/** Extract text from a PDF buffer using pdfjs-dist (server-safe, no browser worker) */
export async function extractPDF(buffer: Buffer): Promise<string> {
  const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");

  // Point workerSrc to the real worker file on disk via file:// URL.
  // This is required in Node.js — setting "" or skipping it causes the
  // "No GlobalWorkerOptions.workerSrc specified" error.
  const workerPath = path.resolve(
    process.cwd(),
    "node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs"
  );
  pdfjsLib.GlobalWorkerOptions.workerSrc = `file://${workerPath}`;

  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(buffer),
    useWorkerFetch: false,
    isEvalSupported: false,
    useSystemFonts: true,
  });

  const pdf = await loadingTask.promise;
  const textParts: string[] = [];

  // Extract text from every page
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ");
    textParts.push(pageText);
  }

  return textParts.join("\n");
}

/** Extract text from a DOCX buffer using mammoth */
export async function extractDOCX(buffer: Buffer): Promise<string> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}