import TodoApp from "@/components/TodoApp";

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10 text-zinc-900">
      <div className="mx-auto max-w-2xl space-y-6">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">My Todos</h1>
          <p className="mt-1 text-sm text-zinc-500">
             hello Mariam ;)
          </p>
        </header>
        <TodoApp />
      </div>
    </main>
  );
}
