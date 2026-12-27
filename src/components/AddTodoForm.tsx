"use client";

import { useState, type SubmitEvent } from "react";
import type { Todo, TodoPriority } from "@/types/todo";
import { createTodo } from "@/lib/api/todos";

interface AddTodoFormProps {
  onTodoCreated: (todo: Todo) => void;
}

export default function AddTodoForm({ onTodoCreated }: AddTodoFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TodoPriority>("medium");
  const [dueAt, setDueAt] = useState("");
  const [formKey, setFormKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

 async function handleSubmit(e: SubmitEvent<HTMLFormElement>){
    e.preventDefault();
    if(isSubmitting) return;

    if(!title.trim()){
      setFormError("Title is required.");
      return;
    }
    let due_at: string | null = null;

     if (dueAt.trim()) {
     const parsed = new Date(dueAt);
     if (Number.isNaN(parsed.getTime())) {
     setFormError("Please enter a valid due date");
     return;
        }
      due_at = parsed.toISOString();
     }
    
     setIsSubmitting(true);
     setFormError(null);
     try{
      const created = await createTodo({title: title.trim(), description: description.trim() || null, priority: priority, due_at: due_at});
      onTodoCreated(created);
      setTitle("");
      setDescription("");
      setPriority("medium");
      setDueAt("");
      setFormKey((k) => k + 1);
     }
     catch(err){
      setFormError(err instanceof Error ? err.message: "Failed to create todo");
     }
     finally{
      setIsSubmitting(false);
     }
  }


  return (
    <section
      aria-labelledby="add-todo-heading"
      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/5 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2
          id="add-todo-heading"
          className="text-base font-semibold tracking-tight text-slate-900"
        >
          Add a new task
        </h2>
        <span className="text-xs text-slate-400">
          {title.length}/120
        </span>
      </div>

      <form key={formKey} onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="todo-title"
            className="block text-sm font-medium text-slate-700"
          >
            Title <span className="text-rose-500" aria-hidden="true">*</span>
          </label>
          <input
            id="todo-title"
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
            disabled={isSubmitting}
            placeholder="e.g. Finish Phase 4 UI drills"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (formError) setFormError(null);
            }}
            className="block min-h-12 w-full touch-manipulation rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-60 user-invalid:border-rose-400"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="todo-description"
            className="block text-sm font-medium text-slate-700"
          >
            Description{" "}
            <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <textarea
            id="todo-description"
            name="description"
            rows={2}
            maxLength={500}
            enterKeyHint="enter"
            autoCapitalize="sentences"
            autoCorrect="on"
            spellCheck
            disabled={isSubmitting}
            placeholder="Add extra notes, links, or details..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="block min-h-20 w-full touch-manipulation resize-y rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-base leading-relaxed text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-60"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="todo-priority"
              className="block text-sm font-medium text-slate-700"
            >
              Priority
            </label>
            <select
              id="todo-priority"
              name="priority"
              disabled={isSubmitting}
              value={priority}
              onChange={(e) => setPriority(e.target.value as TodoPriority)}
              className="block min-h-12 w-full touch-manipulation rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-base text-slate-900 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="todo-due-at"
              className="block text-sm font-medium text-slate-700"
            >
              Due date{" "}
              <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="todo-due-at"
              name="due_at"
              type="datetime-local"
              disabled={isSubmitting}
              value={dueAt}
              onChange={(e) => {
                setDueAt(e.target.value);
                if (formError) setFormError(null);
              }}
              className="block min-h-12 w-full touch-manipulation rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-base text-slate-900 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
        </div>

        {formError && (
          <div
            role="alert"
            aria-live="assertive"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
          >
            <span aria-hidden="true" className="mt-0.5 font-bold">
              !
            </span>
            <p>{formError}</p>
          </div>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-12 w-full touch-manipulation cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs shadow-indigo-600/20 transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:bg-indigo-400 sm:w-auto"
          >
            {isSubmitting && (
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
              />
            )}
            {isSubmitting ? "Adding..." : "Add Todo"}
          </button>
        </div>
      </form>
    </section>
  );
}
