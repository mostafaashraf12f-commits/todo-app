"use client";
import { useEffect, useState } from "react";
import type {
  Todo,
  TodoPriority,
  TodoSort,
  TodoStatusFilter,
} from "@/types/todo";
import { getTodos } from "@/lib/api/todos";
import AddTodoForm from "./AddTodoForm";
import TodoItem from "./TodoItem";

type PriorityFilter = "all" | TodoPriority;

const STATUS_OPTIONS: { value: TodoStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
];

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [settledKey, setSettledKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [nowMs, setNowMs] = useState<number | null>(null);

  const [status, setStatus] = useState<TodoStatusFilter>("all");
  const [priority, setPriority] = useState<PriorityFilter>("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sort, setSort] = useState<TodoSort>("due_at");

  const requestKey = `${reloadCount}|${status}|${priority}|${debouncedSearch}|${sort}`;
  const isInitialLoading = settledKey === null;
  const isSearchPending = searchInput.trim() !== debouncedSearch;
  const isFetching = settledKey !== requestKey;
  const isUpdating = !isInitialLoading && (isFetching || isSearchPending);

  // Keeps `nowMs` ticking every minute so tasks turn overdue automatically if the tab stays open.
  useEffect(() => {
    const intervalId = setInterval(() => {
      setNowMs(Date.now());
    }, 60_000);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timerId);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    async function fetchList() {
      try {
        const data = await getTodos({
          status,
          priority: priority === "all" ? undefined : priority,
          search: debouncedSearch || undefined,
          sort,
        });
        if (!cancelled) {
          setTodos(data);
          setNowMs(Date.now());
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load todos");
        }
      } finally {
        if (!cancelled) {
          setSettledKey(requestKey);
        }
      }
    }
    fetchList();
    return () => {
      cancelled = true;
    };
  }, [requestKey, status, priority, debouncedSearch, sort]);


  const hasActiveFilters =
    status !== "all" || priority !== "all" || debouncedSearch !== "";

  function handleClearFilters() {
    setStatus("all");
    setPriority("all");
    setSearchInput("");
    setDebouncedSearch("");
  }

  function handleRetry() {
    setError(null);
    setReloadCount((prev) => prev + 1);
  }

  function handleTodoCreated() {
    setReloadCount((prev) => prev + 1);
  }

  function handleTodoUpdated() {
    setReloadCount((prev) => prev + 1);
  }

  function handleTodoDeleted(deletedId: string) {
    setTodos((prev) => prev.filter((t) => t.id !== deletedId));
  }
  
  return (
    <div className="space-y-6">
      <AddTodoForm onTodoCreated={handleTodoCreated} />

      <search
        aria-label="Filter and sort todos"
        className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/5 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Filter by status"
            className="grid w-full grid-cols-3 rounded-xl bg-slate-100/90 p-1 sm:inline-flex sm:w-auto"
          >
            {STATUS_OPTIONS.map((option) => {
              const isSelected = status === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setStatus(option.value)}
                  className={`min-h-11 touch-manipulation cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:min-h-9 sm:py-1.5 ${
                    isSelected
                      ? "bg-white text-indigo-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {isUpdating && (
              <span
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700"
              >
                <span
                  aria-hidden="true"
                  className="h-3 w-3 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600"
                />
                Updating...
              </span>
            )}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="min-h-10 touch-manipulation cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium text-indigo-600 transition hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:min-h-9"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="space-y-1 sm:col-span-6">
            <label
              htmlFor="filter-search"
              className="block text-xs font-medium text-slate-600"
            >
              Search
            </label>
            <div className="relative">
              <input
                id="filter-search"
                name="search"
                type="search"
                inputMode="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search title or description..."
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="search"
                className="block min-h-12 w-full touch-manipulation rounded-xl border border-slate-300 bg-slate-50/50 py-2 pr-11 pl-3.5 text-base text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/15"
              />
              {searchInput && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchInput("");
                    setDebouncedSearch("");
                  }}
                  className="absolute inset-y-1 right-1 inline-flex min-w-10 touch-manipulation cursor-pointer items-center justify-center rounded-lg text-sm font-semibold text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  ×
                </button>
              )}
            </div>
          </div>

          <div className="space-y-1 sm:col-span-3">
            <label
              htmlFor="filter-priority"
              className="block text-xs font-medium text-slate-600"
            >
              Priority
            </label>
            <select
              id="filter-priority"
              name="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as PriorityFilter)}
              className="block min-h-12 w-full touch-manipulation rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2 text-base text-slate-900 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/15"
            >
              <option value="all">All</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div className="space-y-1 sm:col-span-3">
            <label
              htmlFor="filter-sort"
              className="block text-xs font-medium text-slate-600"
            >
              Sort by
            </label>
            <select
              id="filter-sort"
              name="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as TodoSort)}
              className="block min-h-12 w-full touch-manipulation rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2 text-base text-slate-900 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/15"
            >
              <option value="due_at">Due date</option>
              <option value="created_at">Newest first</option>
            </select>
          </div>
        </div>
      </search>

      <section
        aria-label="Todo list"
        aria-busy={isInitialLoading || isUpdating}
        className="space-y-3"
      >
        {isUpdating && (
          <div
            aria-hidden="true"
            className="h-1 w-full overflow-hidden rounded-full bg-indigo-100"
          >
            <div className="animate-loading-bar h-full w-1/3 rounded-full bg-indigo-600" />
          </div>
        )}

        {isInitialLoading || (isUpdating && todos.length === 0) ? (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-8 text-sm text-slate-500 shadow-xs"
          >
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600"
            />
            {isInitialLoading ? "Loading todos..." : "Updating todos..."}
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
              className="min-h-10 shrink-0 touch-manipulation cursor-pointer rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
            >
              Retry
            </button>
          </div>
        ) : todos.length === 0 ? (
          hasActiveFilters ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-10 text-center">
              <p className="text-sm font-medium text-slate-700">
                No matching todos
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try adjusting your search or filter settings.
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-4 inline-flex min-h-11 touch-manipulation cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-indigo-600 shadow-xs transition hover:border-indigo-200 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-10 text-center">
              <p className="text-sm font-medium text-slate-700">No todos yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Add your first task above to get started.
              </p>
            </div>
          )
        ) : (
          <div
            className={`space-y-3 transition-opacity duration-150 ${
              isUpdating ? "pointer-events-none opacity-55" : "opacity-100"
            }`}
          >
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
                  nowMs={nowMs}
                  onUpdated={handleTodoUpdated}
                  onDeleted={handleTodoDeleted}
                />
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}

