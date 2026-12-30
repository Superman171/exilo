"use client";

import { useEffect, useRef, useState } from "react";
import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Download, FileText, Plus, Trash2 } from "lucide-react";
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
  const [savedLabel, setSavedLabel] = useState("Checking account");
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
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
        setSavedLabel("Sign in required to save notes");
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
          setSavedLabel(`Saved to @${currentUser.username}`);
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
    window.addEventListener("exilo-auth-changed", onAuthChanged);
    return () => {
      active = false;
      window.removeEventListener("exilo-auth-changed", onAuthChanged);
    };
  }, [lessonId]);

  useEffect(() => {
    if (!user || loadedKey !== `${user.id}:${lessonId}`) return;
    setSavedLabel("Saving to account");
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

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <section className="mt-6 rounded-xl border border-border bg-bg-elevated p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-2.5">
          <FileText className="h-4 w-4 shrink-0 text-fg-muted" strokeWidth={1.5} />
          <div>
            <h3 className="text-sm font-medium text-fg">Personal study notes</h3>
            <p className="text-xs text-fg-muted">
              {user
                ? `Private to @${user.username} and synced in PostgreSQL`
                : "Sign in to write and sync private notes for this lesson"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            isDisabled={!user}
            label={`Insert step ${currentStepNumber}`}
            icon={<Plus className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />}
            onClick={handleInsertStep}
          />
          <Button
            variant="secondary"
            size="sm"
            isDisabled={!user || !content.trim()}
            label="Export .md"
            icon={<Download className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />}
            onClick={handleExportMarkdown}
          />
          <IconButton
            variant="ghost"
            size="sm"
            label="Clear lesson notes"
            tooltip="Clear notes"
            isDisabled={!user || !content.trim()}
            icon={<Trash2 className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />}
            onClick={() => setClearDialogOpen(true)}
          />
        </div>
      </div>

      {authChecked && !user ? (
        <div className="mt-4">
          <Banner
            status="info"
            title="Sign in to take private study notes"
            description="Lesson notes are saved privately to your account in PostgreSQL."
            endContent={
              <Button
                variant="primary"
                size="sm"
                label="Sign in"
                href={`/login?next=${encodeURIComponent(`/learn/${lessonId}`)}`}
              />
            }
          />
        </div>
      ) : (
        <div className="mt-4">
          <TextArea
            ref={textareaRef}
            label={`Study notes for ${lessonTitle}`}
            isLabelHidden
            isDisabled={!user}
            value={content}
            onChange={(val) => setContent(val)}
            placeholder={`Write private notes for ${lessonTitle}`}
            rows={6}
            width="100%"
            controlClassName="font-mono text-xs leading-relaxed"
          />
        </div>
      )}

      <div className="mt-3 flex items-center justify-between font-mono text-xs tabular-nums text-fg-subtle">
        <span>{savedLabel}</span>
        <span>
          {wordCount} {wordCount === 1 ? "word" : "words"}
        </span>
      </div>

      <AlertDialog
        isOpen={clearDialogOpen}
        onOpenChange={setClearDialogOpen}
        title="Clear lesson notes?"
        description="This removes all saved study notes for this lesson from your account."
        actionLabel="Clear notes"
        cancelLabel="Keep notes"
        actionVariant="destructive"
        onAction={() => {
          setContent("");
          setClearDialogOpen(false);
        }}
      />
    </section>
  );
}
