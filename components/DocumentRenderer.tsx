"use client";

// Renders the block array, respecting type and alignment
import { Block } from "@/lib/types";

interface Props {
  blocks: Block[];
}

const alignClass = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export default function DocumentRenderer({ blocks }: Props) {
  if (blocks.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-[var(--muted)] font-mono text-sm">
        Upload a document to get started
      </div>
    );
  }

  return (
    <div className="bg-[var(--paper)] shadow-md rounded-lg p-10 min-h-[400px] space-y-4 border border-[var(--border)]">
      {blocks.map((block) => {
        if (block.type === "heading") {
          return (
            <h2
              key={block.id}
              className={`text-2xl font-bold leading-snug text-[var(--ink)] ${alignClass[block.alignment]}`}
              style={{ fontFamily: "Georgia, serif" }}
            >
              {block.text}
            </h2>
          );
        }
        return (
          <p
            key={block.id}
            className={`text-base leading-relaxed text-[var(--ink)] ${alignClass[block.alignment]}`}
          >
            {block.text}
          </p>
        );
      })}
    </div>
  );
}