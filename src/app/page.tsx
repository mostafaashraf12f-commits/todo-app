import AuthBar from "@/components/AuthBar";
import TodoApp from "@/components/TodoApp";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-50 px-4 py-10 text-slate-900 sm:px-6 sm:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.14),_transparent_70%)]"
      />
      <div className="relative mx-auto max-w-2xl space-y-8">
        <header className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/80 px-3 py-1 text-xs font-medium text-indigo-700 shadow-xs backdrop-blur-xs">
              <span className="h-2 w-2 rounded-full bg-indigo-500" />
              Workspace
            </div>
            <AuthBar />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            My Todos
          </h1>
          <p className="text-sm text-slate-500">a start of something big (praying emoji)</p>
        </header>
        <TodoApp />
      </div>
    </main>
  );
}
