"use server";

import { extractDOCX, extractPDF, textToBlocks } from "@/lib/extract";
import { applyOperations } from "@/lib/applyOperations";
import { Block, AIResponse } from "@/lib/types";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

/** Parse uploaded file, return blocks */
export async function parseFileAction(formData: FormData): Promise<Block[]> {
  const file = formData.get("file") as File;
  if (!file) throw new Error("No file provided");

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  let text = "";
  if (file.name.endsWith(".pdf")) {
    text = await extractPDF(buffer);
  } else if (file.name.endsWith(".docx")) {
    text = await extractDOCX(buffer);
  } else {
    text = buffer.toString("utf-8");
  }

  return textToBlocks(text);
}

/** Send user message + current blocks to Gemini, apply returned operations */
export async function chatAction(
  userMessage: string,
  blocks: Block[]
): Promise<{ blocks: Block[]; error?: string }> {
  const blockSummary = blocks
    .map(
      (b, i) =>
        `id=${b.id} index=${i} type=${b.type} alignment=${b.alignment} text="${b.text.slice(0, 80)}"`
    )
    .join("\n");

  const prompt = `You are an AI document editor. Modify only the required blocks.
Return only valid JSON. Do not explain. Do not add markdown fences.

Available blocks:
${blockSummary}

Return JSON in this EXACT format:
{
  "operations": [
    {
      "target_id": "string (use the id field above)",
      "action": "rewrite | align | change_type",
      "value": "string"
    }
  ]
}

For align: value must be "left", "center", or "right".
For change_type: value must be "heading" or "paragraph".
For rewrite: value is the new text.
When user says "title" or "first line" refer to index=0.
When user says "second paragraph" find the second block with type=paragraph.

User instruction: ${userMessage}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const rawText = response.text ?? "";

    // Strip markdown fences if Gemini adds them anyway
    const cleaned = rawText.replace(/```json|```/g, "").trim();
    const parsed: AIResponse = JSON.parse(cleaned);

    const newBlocks = applyOperations(blocks, parsed.operations);
    return { blocks: newBlocks };
  } catch (err) {
    console.error("Gemini error:", err);
    return { blocks, error: "Failed to parse AI response. Try rephrasing." };
  }
}