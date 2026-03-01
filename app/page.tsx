"use client";

import { useState } from "react";
import { Block } from "@/lib/types";
import FileUploader from "@/components/FileUploader";
import DocumentRenderer from "@/components/DocumentRenderer";
import ChatBox from "@/components/ChatBox";

export default function Home() {
  const [blocks, setBlocks] = useState<Block[]>([]);

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      {/* Top bar */}
      <header className="border-b border-[var(--border)] bg-[var(--ink)] text-[var(--bg)] px-8 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight" style={{ fontFamily: "Georgia, serif" }}>
            DocEdit
          </h1>
          <p className="text-xs font-mono opacity-50 uppercase tracking-widest">
            AI-Powered Document Editor
          </p>
        </div>
        {blocks.length > 0 && (
          <span className="text-xs font-mono opacity-60">
            {blocks.length} blocks loaded
          </span>
        )}
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        {/* Left: Upload + Document */}
        <div className="flex flex-col gap-6">
          {blocks.length === 0 && (
            <FileUploader onBlocksLoaded={setBlocks} />
          )}

          {blocks.length > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-[var(--muted)] uppercase tracking-widest">
                Document
              </span>
              <button
                onClick={() => setBlocks([])}
                className="text-xs font-mono text-[var(--accent)] hover:underline"
              >
                ← Upload new file
              </button>
            </div>
          )}

          <DocumentRenderer blocks={blocks} />
        </div>

        {/* Right: Chat */}
        <div className="h-[600px] lg:h-auto lg:min-h-[500px]">
          <ChatBox blocks={blocks} onBlocksUpdated={setBlocks} />
        </div>
      </main>
    </div>
  );
}
