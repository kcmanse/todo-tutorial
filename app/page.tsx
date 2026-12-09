import { TodoApp } from "@/components/todo-app"

export default function Page() {
  return (
    <div className="min-h-svh bg-gradient-to-b from-primary/10 via-background to-background">
      <main className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 pt-16 pb-10 sm:px-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight">오늘의 할 일</h1>
          <p className="text-sm text-muted-foreground">
            하나씩 끝내 나가는 하루를 만들어 보세요
          </p>
        </header>
        <TodoApp />
      </main>
    </div>
  )
}
