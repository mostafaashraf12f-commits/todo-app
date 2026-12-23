"use client";
import { useEffect, useState } from "react";
import type { Todo } from "@/types/todo";
import { getTodos } from "@/lib/api/todos";




export default function TodoApp(){
    const [todos, setTodos] = useState<Todo[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadCount, setReloadCount] = useState(0);
    useEffect(() => {
        let cancelled = false;
        async function fetchList() {
            try {
                const data = await getTodos();
                if (!cancelled){
                    setTodos(data);
                    setError(null);
                }
            }
            catch (err) {
            if (!cancelled) {
                setError(err instanceof Error ? err.message : "Failed to load todos");
                }
            }
            finally {
                if(!cancelled){
                    setIsLoading(false);
                }
            }
        }
        fetchList();
        return () => {cancelled = true};
    },
 [reloadCount])

    function handleRetry(){
        setIsLoading(true);
        setError(null);
        setReloadCount((prev) => prev + 1);
    }

    if (isLoading) {
      return (
        <p className="rounded-lg border border-zinc-200 bg-white p-6 text-center text-sm text-zinc-500">
          Loading todos...
        </p>
      );
    }

    if (error) {
      return (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="shrink-0 cursor-pointer rounded-md bg-red-600 px-3 py-1.5 font-medium text-white hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      );
    }

    if (todos.length === 0) {
      return (
        <p className="rounded-lg border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
          No todos yet.
        </p>
      );
    }

    return (
      <ul className="space-y-3">
        {todos.map((todo) => (
          <li
            key={todo.id}
            className="flex items-start justify-between gap-4 rounded-lg border border-zinc-200 bg-white p-4 shadow-xs"
          >
            <div className="min-w-0 flex-1">
              <p
                className={
                  todo.is_completed
                    ? "font-medium text-zinc-400 line-through"
                    : "font-medium text-zinc-900"
                }
              >
                {todo.title}
              </p>
              {todo.description && (
                <p className="mt-1 text-sm text-zinc-600">{todo.description}</p>
              )}
            </div>
            <span
              className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                todo.priority === "high"
                  ? "bg-red-100 text-red-700"
                  : todo.priority === "medium"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-zinc-100 text-zinc-700"
              }`}
            >
              {todo.priority}
            </span>
          </li>
        ))}
      </ul>
    );
}

