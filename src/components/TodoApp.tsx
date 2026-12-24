"use client";
import { useEffect, useState } from "react";
import type { Todo } from "@/types/todo";
import { getTodos } from "@/lib/api/todos";
import AddTodoForm from "./AddTodoForm";

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function fetchList() {
      try {
        const data = await getTodos();
        if (!cancelled) {
          setTodos(data);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load todos");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }
    fetchList();
    return () => {
      cancelled = true;
    };
  }, [reloadCount]);

  function handleRetry() {
    setIsLoading(true);
    setError(null);
    setReloadCount((prev) => prev + 1);
  }

  function handleTodoCreated(newTodo: Todo) {
    setTodos((prev) => [newTodo, ...prev]);
  }

  return (
    <div className="space-y-6">
      <AddTodoForm onTodoCreated={handleTodoCreated} />

      <section aria-label="Todo list" className="space-y-3">
        {isLoading ? (
          <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-8 text-sm text-slate-500 shadow-xs">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
            Loading todos...
          </div>
        ) : error ? (
          <div
            role="alert"
            className="flex items-center justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
          >
            <p>{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="shrink-0 cursor-pointer rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
            >
              Retry
            </button>
          </div>
        ) : todos.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-10 text-center">
            <p className="text-sm font-medium text-slate-700">No todos yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Add your first task above to get started.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Tasks
              </h2>
              <span className="rounded-full bg-slate-200/70 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {todos.length}
              </span>
            </div>
            <ul className="space-y-3">
              {todos.map((todo) => (
                <li
                  key={todo.id}
                  className="group flex items-start justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:border-slate-300 hover:shadow-sm"
                >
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
                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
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
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}

