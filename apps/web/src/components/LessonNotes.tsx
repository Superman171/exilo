"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FileText, Lock, Plus, Trash2 } from "lucide-react";
import { fetchCurrentUser, fetchLessonNote, saveLessonNote, type AuthUser } from "@/lib/api";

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
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [content, setContent] = useState("");
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [savedLabel, setSavedLabel] = useState("Checking account…");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let active = true;
    const loadForAccount = async () => {
      const currentUser = await fetchCurrentUser();
      if (!active) return;
      setUser(currentUser);
      setAuthChecked(true);

      if (!currentUser) {
        setContent("");
        setLoadedKey(null);
        setSavedLabel("Sign in required to save notes to your account");
        return;
      }

      try {
        const note = await fetchLessonNote(lessonId);
        if (!active) return;
        setContent(note.content);
        setLoadedKey(`${currentUser.id}:${lessonId}`);
        if (note.updatedAt) {
          const ts = new Date(note.updatedAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
          });
          setSavedLabel(`Synced to @${currentUser.username} · ${ts}`);
        } else {
          setSavedLabel(`Saved to account @${currentUser.username}`);
        }
      } catch {
        if (!active) return;
        setSavedLabel("Could not load notes from server");
      }
    };

    void loadForAccount();
    const onAuthChanged = () => {
      void loadForAccount();
    };
    window.addEventListener("skillforge-auth-changed", onAuthChanged);
    return () => {
      active = false;
      window.removeEventListener("skillforge-auth-changed", onAuthChanged);
    };
  }, [lessonId]);

  useEffect(() => {
    if (!user || loadedKey !== `${user.id}:${lessonId}`) return;
    setSavedLabel("Saving to account…");
    const timer = window.setTimeout(() => {
      void saveLessonNote(lessonId, content)
        .then((saved) => {
          const ts = saved.updatedAt
            ? new Date(saved.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
          setSavedLabel(`Saved to @${user.username} at ${ts}`);
        })
        .catch(() => {
          setSavedLabel("Failed to sync — check API server");
        });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [content, lessonId, loadedKey, user]);

  const handleInsertStep = () => {
    if (!user) return;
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
    if (!user || !content.trim()) return;
    if (window.confirm("Clear all notes saved to your account for this lesson?")) {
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
              {user
                ? `Private to your account (@${user.username}) and persisted in PostgreSQL.`
                : "Sign in to write and persist private notes for your account only."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={!user}
            onClick={handleInsertStep}
            className="inline-flex items-center gap-1 rounded-md border border-border bg-bg px-2.5 py-1 text-xs font-medium text-fg hover:border-border-strong hover:bg-bg-subtle disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            Insert Step {currentStepNumber}
          </button>
          <button
            type="button"
            onClick={handleExportMarkdown}
            disabled={!user || !content.trim()}
            className="inline-flex items-center gap-1 rounded-md border border-border bg-bg px-2.5 py-1 text-xs text-fg-muted hover:border-border-strong hover:text-fg disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Export .md
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={!user || !content.trim()}
            aria-label="Clear lesson notes"
            className="inline-flex items-center rounded-md border border-border bg-bg p-1.5 text-fg-muted hover:border-red-500/40 hover:text-danger disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {authChecked && !user ? (
        <div className="mt-3 flex items-center gap-2.5 rounded-md border border-dashed border-border bg-bg-subtle/40 px-4 py-6 text-xs text-fg-muted">
          <Lock className="h-4 w-4 shrink-0 text-fg-subtle" />
          <span>
            Notes are strictly scoped per account and no longer stored in shared browser{" "}
            <code className="font-mono text-[11px] text-fg">localStorage</code>. Click{" "}
            <strong className="text-fg">Sign in</strong> in the top bar to take private notes.
          </span>
        </div>
      ) : (
        <textarea
          ref={textareaRef}
          disabled={!user}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={`Write private notes for "${lessonTitle}"…\n\nTip: Click "Insert Step ${currentStepNumber}" to capture notes linked to the current diagram step.`}
          rows={6}
          className="mt-3 w-full resize-y rounded-md border border-border bg-bg px-3.5 py-2.5 font-mono text-xs leading-relaxed text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none disabled:opacity-50"
        />
      )}

      <div className="mt-2 flex items-center justify-between text-[11px] text-fg-subtle">
        <span className="font-mono">{savedLabel}</span>
        <span className="font-mono">
          {wordCount} {wordCount === 1 ? "word" : "words"}
        </span>
      </div>
    </section>
  );
}
