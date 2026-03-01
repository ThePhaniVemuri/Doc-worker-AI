"use client";

import { useState, useRef, useEffect } from "react";
import { chatAction } from "@/app/actions";
import { Block } from "@/lib/types";
import { Send } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  text: string;
}

interface Props {
  blocks: Block[];
  onBlocksUpdated: (blocks: Block[]) => void;
}

export default function ChatBox({ blocks, onBlocksUpdated }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend() {
    if (!input.trim() || blocks.length === 0) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setLoading(true);

    const { blocks: newBlocks, error } = await chatAction(userMsg, blocks);
    onBlocksUpdated(newBlocks);
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        text: error ?? "Done! Document updated.",
      },
    ]);
    setLoading(false);
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="flex flex-col h-full border border-[var(--border)] rounded-lg bg-[var(--paper)] overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--ink)]">
        <span className="text-xs font-mono uppercase tracking-widest text-[var(--bg)]">
          AI Editor
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-xs text-[var(--muted)] font-mono text-center mt-8">
            Try: "Align the title to center"<br />
            or "Make the second paragraph a heading"
          </p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`text-sm px-3 py-2 rounded-lg max-w-[85%] ${
              m.role === "user"
                ? "ml-auto bg-[var(--accent)] text-white"
                : "bg-[var(--bg)] text-[var(--ink)] border border-[var(--border)]"
            }`}
          >
            {m.text}
          </div>
        ))}
        {loading && (
          <div className="text-xs font-mono text-[var(--muted)] animate-pulse">
            Thinking…
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-[var(--border)] flex gap-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder={blocks.length === 0 ? "Upload a file first…" : "Edit command…"}
          disabled={blocks.length === 0 || loading}
          rows={2}
          className="flex-1 resize-none text-sm border border-[var(--border)] rounded px-3 py-2 bg-[var(--bg)] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] disabled:opacity-40"
        />
        <button
          onClick={handleSend}
          disabled={loading || blocks.length === 0 || !input.trim()}
          className="px-3 py-2 bg-[var(--accent)] text-white rounded hover:opacity-90 disabled:opacity-40 transition-opacity"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}