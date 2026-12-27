"use client";

import { useEffect, useId, useRef, useState, type SubmitEvent } from "react";
import type { Todo, TodoPriority } from "@/types/todo";
import { deleteTodo, updateTodo } from "@/lib/api/todos";

interface TodoItemProps {
  todo: Todo;
  nowMs: number | null;
  onUpdated: (todo: Todo) => void;
  onDeleted: (id: string) => void;
}

function toLocalDateTimeInput(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatDueAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function isTodoOverdue(todo: Todo, nowMs: number | null): boolean {
  if (nowMs === null || todo.is_completed || todo.due_at === null) {
    return false;
  }
  const dueMs = Date.parse(todo.due_at);
  return !Number.isNaN(dueMs) && dueMs < nowMs;
}

export default function TodoItem({ todo, nowMs, onUpdated, onDeleted }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [rowError, setRowError] = useState<string | null>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogTitleId = useId();

  const [editTitle, setEditTitle] = useState(todo.title);
  const [editDescription, setEditDescription] = useState(todo.description ?? "");
  const [editPriority, setEditPriority] = useState<TodoPriority>(todo.priority);
  const [editDueAt, setEditDueAt] = useState(toLocalDateTimeInput(todo.due_at));

  useEffect(() => {
    const dialog = deleteDialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [isEditing]);

  function openDeleteDialog() {
    if (isPending) return;
    deleteDialogRef.current?.showModal();
  }

  function handleDeleteDialogClose() {
    const dialog = deleteDialogRef.current;
    if (!dialog) return;
    const choice = dialog.returnValue;
    dialog.returnValue = "";
    if (choice === "delete") {
      void handleDelete();
    }
  }

  function startEditing() {
    setEditTitle(todo.title);
    setEditDescription(todo.description ?? "");
    setEditPriority(todo.priority);
    setEditDueAt(toLocalDateTimeInput(todo.due_at));
    setRowError(null);
    setIsEditing(true);
  }

  function cancelEditing() {
    setIsEditing(false);
    setRowError(null);
  }

  async function handleToggle() {
    if (isPending) return;
    setIsPending(true);
    setRowError(null);
    try {
      const updated = await updateTodo(todo.id, {is_completed: !todo.is_completed});
      onUpdated(updated);
    }
    catch(err)
      {
        setRowError(err instanceof Error ? err.message : "Failed to update todo");
      }
      finally{
        setIsPending(false);
      }

  }
  async function handleDelete() {
    if (isPending) return;
    setIsPending(true); setRowError(null);
    try{
      await deleteTodo(todo.id);
      onDeleted(todo.id);
    }
    catch(err){
      setRowError(err instanceof Error ? err.message : "failed to delete todo");
    }
    finally{
    setIsPending(false);
    }
  }

   async function handleEditSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if(isPending) return;
    if(!editTitle.trim()){
      setRowError("title is required");
    return;
    }
    let due_at: string | null = null;
    if (editDueAt.trim()) {
      const parsed = new Date(editDueAt);
      if (Number.isNaN(parsed.getTime())) {
        setRowError("Please enter a valid due date");
        return;
      }
      due_at = parsed.toISOString();
    }

    setIsPending(true);
    setRowError(null);
    try {
      const updated = await updateTodo(todo.id, {
        title: editTitle.trim(),
        description: editDescription.trim() || null,
        priority: editPriority,
        due_at,
      });
      onUpdated(updated);
      setIsEditing(false);
    }
    catch(err) {
        setRowError(err instanceof Error ? err.message : "Failed to save changes");
    }
    finally {
      setIsPending(false);
    }
   }


  const formattedDue = todo.due_at ? formatDueAt(todo.due_at) : null;
  const overdue = isTodoOverdue(todo, nowMs);

  if (isEditing) {
    return (
      <li className="rounded-2xl border border-indigo-200 bg-white p-4 shadow-sm ring-2 ring-indigo-500/10 sm:p-5">
        <form onSubmit={handleEditSubmit} className="space-y-3.5">
          <div className="space-y-1">
            <label
              htmlFor={`edit-title-${todo.id}`}
              className="block text-xs font-medium text-slate-600"
            >
              Title <span className="text-rose-500" aria-hidden="true">*</span>
            </label>
            <input
              id={`edit-title-${todo.id}`}
              name="title"
              type="text"
              inputMode="text"
              enterKeyHint="next"
              autoCapitalize="sentences"
              autoCorrect="on"
              spellCheck
              autoComplete="off"
              required
              maxLength={120}
              disabled={isPending}
              value={editTitle}
              onChange={(e) => {
                setEditTitle(e.target.value);
                if (rowError) setRowError(null);
              }}
              className="block min-h-12 w-full touch-manipulation rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-base text-slate-900 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor={`edit-desc-${todo.id}`}
              className="block text-xs font-medium text-slate-600"
            >
              Description
            </label>
            <textarea
              id={`edit-desc-${todo.id}`}
              name="description"
              rows={2}
              maxLength={500}
              enterKeyHint="enter"
              autoCapitalize="sentences"
              autoCorrect="on"
              spellCheck
              disabled={isPending}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="Optional notes..."
              className="block min-h-20 w-full touch-manipulation resize-y rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-base leading-relaxed text-slate-900 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor={`edit-priority-${todo.id}`}
                className="block text-xs font-medium text-slate-600"
              >
                Priority
              </label>
              <select
                id={`edit-priority-${todo.id}`}
                name="priority"
                disabled={isPending}
                value={editPriority}
                onChange={(e) => setEditPriority(e.target.value as TodoPriority)}
                className="block min-h-12 w-full touch-manipulation rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-base text-slate-900 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`edit-due-${todo.id}`}
                className="block text-xs font-medium text-slate-600"
              >
                Due date
              </label>
              <input
                id={`edit-due-${todo.id}`}
                name="due_at"
                type="datetime-local"
                disabled={isPending}
                value={editDueAt}
                onChange={(e) => {
                  setEditDueAt(e.target.value);
                  if (rowError) setRowError(null);
                }}
                className="block min-h-12 w-full touch-manipulation rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-base text-slate-900 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>
          </div>

          {rowError && (
            <div
              role="alert"
              aria-live="assertive"
              className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
            >
              <span aria-hidden="true" className="font-bold">!</span>
              <p>{rowError}</p>
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={cancelEditing}
              disabled={isPending}
              className="min-h-11 w-full touch-manipulation cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-10 sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex min-h-11 w-full touch-manipulation cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:bg-indigo-400 sm:min-h-10 sm:w-auto"
            >
              {isPending && (
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white"
                />
              )}
              {isPending ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li
      className={`group rounded-2xl border p-4 shadow-xs transition hover:shadow-sm ${
        overdue
          ? "border-rose-200/90 bg-rose-50/30 hover:border-rose-300"
          : "border-slate-200/80 bg-white hover:border-slate-300"
      } ${isPending ? "opacity-65" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <input
            type="checkbox"
            checked={todo.is_completed}
            disabled={isPending}
            onChange={handleToggle}
            aria-label={`Mark "${todo.title}" as ${todo.is_completed ? "incomplete" : "complete"}`}
            className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded border-slate-300 accent-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed"
          />
          <div className="min-w-0 flex-1">
            <p
              className={
                todo.is_completed
                  ? "font-medium text-slate-400 line-through"
                  : "font-medium text-slate-900"
              }
            >
              {todo.title}
            </p>
            {todo.description && (
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                {todo.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
              todo.priority === "high"
                ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200/80"
                : todo.priority === "medium"
                  ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80"
                  : "bg-slate-100 text-slate-700 ring-1 ring-slate-200/80"
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                todo.priority === "high"
                  ? "bg-rose-500"
                  : todo.priority === "medium"
                    ? "bg-amber-500"
                    : "bg-slate-400"
              }`}
            />
            {todo.priority}
          </span>

          <button
            type="button"
            onClick={startEditing}
            disabled={isPending}
            className="min-h-9 touch-manipulation cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Edit
          </button>

          <button
            type="button"
            onClick={openDeleteDialog}
            disabled={isPending}
            className="min-h-9 touch-manipulation cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? "..." : "Delete"}
          </button>
        </div>
      </div>

      {formattedDue && (
        <div className="mt-3 flex justify-end">
          <time
            dateTime={todo.due_at ?? undefined}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium ${
              overdue
                ? "bg-rose-100/80 text-rose-700 ring-1 ring-rose-200/80"
                : "bg-slate-100/80 text-slate-600"
            }`}
          >
            {overdue && (
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-rose-500"
              />
            )}
            {overdue ? `Overdue · ${formattedDue}` : `Due ${formattedDue}`}
          </time>
        </div>
      )}

      {rowError && (
        <div
          role="alert"
          aria-live="assertive"
          className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
        >
          <span aria-hidden="true" className="font-bold">!</span>
          <p>{rowError}</p>
        </div>
      )}

      <dialog
        ref={deleteDialogRef}
        aria-labelledby={deleteDialogTitleId}
        onClose={handleDeleteDialogClose}
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-950/45 backdrop:backdrop-blur-xs"
      >
        <div className="space-y-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-base font-bold text-rose-600 ring-1 ring-rose-200/80">
            <span aria-hidden="true">!</span>
          </div>
          <h1
            id={deleteDialogTitleId}
            className="text-base font-semibold tracking-tight text-slate-950"
          >
            Delete this task?
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            Are you sure you want to permanently delete{" "}
            <span className="font-medium text-slate-900">&ldquo;{todo.title}&rdquo;</span>?
            This can&apos;t be undone.
          </p>
        </div>

        <form method="dialog" className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="submit"
            value="cancel"
            autoFocus
            className="min-h-10 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Cancel
          </button>
          <button
            type="submit"
            value="delete"
            className="min-h-10 cursor-pointer rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
          >
            Delete
          </button>
        </form>
      </dialog>
    </li>
  );
}
