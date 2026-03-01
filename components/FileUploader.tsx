"use client";

import { useState } from "react";
import { parseFileAction } from "@/app/actions";
import { Block } from "@/lib/types";
import { Upload, FileText } from "lucide-react";

interface Props {
  onBlocksLoaded: (blocks: Block[]) => void;
}

export default function FileUploader({ onBlocksLoaded }: Props) {
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setLoading(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const blocks = await parseFileAction(fd);
      onBlocksLoaded(blocks);
    } catch (err) {
      alert("Failed to parse file.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border-2 border-dashed border-[var(--border)] rounded-lg p-8 text-center hover:border-[var(--accent)] transition-colors">
      <label className="cursor-pointer flex flex-col items-center gap-3">
        <Upload className="w-10 h-10 text-[var(--muted)]" />
        <span className="text-sm font-mono text-[var(--muted)] uppercase tracking-widest">
          {loading ? "Parsing…" : fileName ? fileName : "Upload PDF or DOCX"}
        </span>
        <input
          type="file"
          accept=".pdf,.docx,.txt"
          onChange={handleFile}
          className="hidden"
        />
        {!loading && (
          <span className="mt-1 text-xs text-[var(--muted)]">
            <FileText className="inline w-3 h-3 mr-1" />
            PDF · DOCX · TXT
          </span>
        )}
      </label>
    </div>
  );
}