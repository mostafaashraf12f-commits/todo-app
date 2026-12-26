"use client";
import { useEffect, useState } from "react";
import type { Todo } from "@/types/todo";
import { getTodos } from "@/lib/api/todos";
import AddTodoForm from "./AddTodoForm";
import TodoItem from "./TodoItem";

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

  function handleTodoUpdated(updated: Todo){
    setTodos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
  }

  function handleTodoDeleted(deletedId: string){
    setTodos((prev) => prev.filter((t) => t.id !== deletedId));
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
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  onUpdated={handleTodoUpdated}
                  onDeleted={handleTodoDeleted}
                />
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}

