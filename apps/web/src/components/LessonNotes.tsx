"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FileText, Plus, Trash2 } from "lucide-react";
import { loadLessonNoteLocal, saveLessonNoteLocal } from "@/lib/storage";

interface LessonNotesProps {
  lessonId: string;
  lessonTitle: string;
  currentStepNumber: number;
  currentStepTitle: string;
}

export function LessonNotes({
  lessonId,
  lessonTitle,
  currentStepNumber,
  currentStepTitle
}: LessonNotesProps) {
  const [content, setContent] = useState("");
  const [loadedLessonId, setLoadedLessonId] = useState<string | null>(null);
  const [savedLabel, setSavedLabel] = useState("Saved in browser");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const note = loadLessonNoteLocal(lessonId);
    setContent(note.content);
    setLoadedLessonId(lessonId);
    if (note.updatedAt) {
      const ts = new Date(note.updatedAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      });
      setSavedLabel(`Saved locally · ${ts}`);
    } else {
      setSavedLabel("Saved automatically in your browser");
    }
  }, [lessonId]);

  useEffect(() => {
    if (loadedLessonId !== lessonId) return;
    setSavedLabel("Saving…");
    const timer = window.setTimeout(() => {
      const saved = saveLessonNoteLocal(lessonId, content);
      const ts = saved.updatedAt
        ? new Date(saved.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setSavedLabel(`Saved locally at ${ts}`);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [content, lessonId, loadedLessonId]);

  const handleInsertStep = () => {
    const snippet = `## Step ${currentStepNumber}: ${currentStepTitle}\n- `;
    setContent((prev) => {
      const sep = prev.length === 0 ? "" : prev.endsWith("\n\n") ? "" : prev.endsWith("\n") ? "\n" : "\n\n";
      return `${prev}${sep}${snippet}`;
    });
    window.requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    });
  };

  const handleExportMarkdown = () => {
    const header = `# ${lessonTitle}\n\n`;
    const blob = new Blob([header + content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${lessonId}-notes.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    if (!content.trim()) return;
    if (window.confirm("Clear all notes saved for this lesson?")) {
      setContent("");
    }
  };

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <section className="mt-6 rounded-lg border border-border bg-bg-elevated p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-accent" />
          <div>
            <h3 className="text-sm font-semibold text-fg">Personal Study Notes</h3>
            <p className="text-[11px] text-fg-muted">
              Saved automatically in your browser for this lesson.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleInsertStep}
            className="inline-flex items-center gap-1 rounded-md border border-border bg-bg px-2.5 py-1 text-xs font-medium text-fg hover:border-border-strong hover:bg-bg-subtle"
          >
            <Plus className="h-3.5 w-3.5" />
            Insert Step {currentStepNumber}
          </button>
          <button
            type="button"
            onClick={handleExportMarkdown}
            disabled={!content.trim()}
            className="inline-flex items-center gap-1 rounded-md border border-border bg-bg px-2.5 py-1 text-xs text-fg-muted hover:border-border-strong hover:text-fg disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Export .md
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={!content.trim()}
            aria-label="Clear lesson notes"
            className="inline-flex items-center rounded-md border border-border bg-bg p-1.5 text-fg-muted hover:border-red-500/40 hover:text-danger disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <textarea
        ref={textareaRef}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={`Write personal notes for "${lessonTitle}"…\n\nTip: Click "Insert Step ${currentStepNumber}" to capture notes linked to the current diagram step.`}
        rows={6}
        className="mt-3 w-full resize-y rounded-md border border-border bg-bg px-3.5 py-2.5 font-mono text-xs leading-relaxed text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none"
      />

      <div className="mt-2 flex items-center justify-between text-[11px] text-fg-subtle">
        <span className="font-mono">{savedLabel}</span>
        <span className="font-mono">
          {wordCount} {wordCount === 1 ? "word" : "words"}
        </span>
      </div>
    </section>
  );
}
