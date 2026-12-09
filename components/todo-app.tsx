"use client"

import { useRef, useState, useSyncExternalStore } from "react"
import {
  ClipboardListIcon,
  ListFilterIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useTodos, type Todo } from "@/hooks/use-todos"
import { cn } from "@/lib/utils"

type Filter = "all" | "active" | "completed"

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "active", label: "진행중" },
  { value: "completed", label: "완료" },
]

// localStorage 지원 여부는 바뀌지 않으므로 구독할 이벤트가 없다
const subscribeNothing = () => () => {}

export function TodoApp() {
  const { todos, addTodo, toggleTodo, deleteTodo, editTodo, clearCompleted } =
    useTodos()
  const [draft, setDraft] = useState("")
  const [filter, setFilter] = useState<Filter>("all")

  const completedCount = todos.filter((todo) => todo.completed).length

  const visibleTodos = todos.filter((todo) =>
    filter === "all"
      ? true
      : filter === "active"
        ? !todo.completed
        : todo.completed
  )

  const submitDraft = () => {
    const text = draft.trim()
    if (!text) return
    addTodo(text)
    setDraft("")
    // 새 항목이 필터에 가려지지 않도록 전체 보기로 돌아간다
    setFilter("all")
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // 한글 조합 중 Enter는 무시 (중복 추가 방지)
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return
    submitDraft()
  }

  const canSave = useSyncExternalStore(
    subscribeNothing,
    () => "localStorage" in window,
    // 서버는 브라우저 기능을 알 수 없으므로 대부분의 경우인 "저장됨"으로 그린다.
    // hydration이 끝난 뒤 실제 브라우저 값으로 다시 그려 불일치 에러를 막는다
    () => true
  )

  const totalCount = todos.length
  const activeCount = totalCount - completedCount
  const progress =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100)

  const counts: Record<Filter, number> = {
    all: totalCount,
    active: activeCount,
    completed: completedCount,
  }

  return (
    <div className="flex flex-col gap-5">
      <ProgressSummary
        total={totalCount}
        completed={completedCount}
        active={activeCount}
        progress={progress}
      />
      <section className="flex flex-col gap-3">
        <div className="flex gap-2 rounded-2xl border bg-card p-1.5 shadow-sm transition-shadow focus-within:border-primary/40 focus-within:shadow-md focus-within:ring-4 focus-within:ring-primary/10">
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="무엇을 해야 하나요?"
            aria-label="새 할 일"
            autoFocus
            className="h-10 flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
          <Button
            onClick={submitDraft}
            disabled={!draft.trim()}
            className="h-10 rounded-xl px-4"
          >
            <PlusIcon data-icon="inline-start" />
            추가
          </Button>
        </div>
        <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
          <TabsList aria-label="필터" className="h-10! w-full">
            {FILTERS.map(({ value, label }) => (
              <TabsTrigger key={value} value={value} className="group/trigger">
                {label}
                {/* 개수는 눈으로만 보여 주고, 탭 이름은 그대로 읽히게 한다 */}
                <span
                  aria-hidden
                  className="min-w-5 rounded-full bg-muted-foreground/10 px-1.5 text-xs leading-5 text-muted-foreground tabular-nums group-data-[state=active]/trigger:bg-primary group-data-[state=active]/trigger:text-primary-foreground"
                >
                  {counts[value]}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        {visibleTodos.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed py-12 text-center">
            <div className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              {todos.length === 0 ? (
                <ClipboardListIcon aria-hidden className="size-7" />
              ) : (
                <ListFilterIcon aria-hidden className="size-7" />
              )}
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium">
                {todos.length === 0
                  ? "할 일이 없습니다"
                  : "해당하는 할 일이 없습니다"}
              </p>
              <p className="text-xs text-muted-foreground">
                {todos.length === 0
                  ? "위 입력창에 첫 할 일을 적어 보세요"
                  : "다른 탭을 눌러 확인해 보세요"}
              </p>
            </div>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {visibleTodos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={() => toggleTodo(todo.id)}
                onDelete={() => deleteTodo(todo.id)}
                onEdit={(text) => editTodo(todo.id, text)}
              />
            ))}
          </ul>
        )}
      </section>
      <footer className="flex min-h-8 items-center justify-between gap-2 px-1">
        <p className="text-xs text-muted-foreground">
          {canSave
            ? "할 일은 이 브라우저에 저장됩니다"
            : "이 브라우저에서는 할 일이 저장되지 않습니다"}
        </p>
        {completedCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearCompleted}
            className="text-muted-foreground hover:text-destructive"
          >
            완료한 일 지우기 ({completedCount})
          </Button>
        )}
      </footer>
    </div>
  )
}

const RING_RADIUS = 26
const RING_LENGTH = 2 * Math.PI * RING_RADIUS

function ProgressSummary({
  total,
  completed,
  active,
  progress,
}: {
  total: number
  completed: number
  active: number
  progress: number
}) {
  const title =
    total === 0
      ? "새로운 하루를 시작해요"
      : active === 0
        ? "모두 끝냈어요!"
        : `${active}개 남았어요`
  const subtitle =
    total === 0
      ? "할 일을 추가하면 진행률을 보여 드려요"
      : `${completed}/${total} 완료`

  return (
    <section className="relative flex items-center gap-4 overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/75 p-5 text-primary-foreground shadow-lg shadow-primary/20">
      {/* 배경 장식 */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full bg-primary-foreground/10"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-4 -bottom-14 size-28 rounded-full bg-primary-foreground/10"
      />
      <div
        role="progressbar"
        aria-label="완료한 비율"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="relative size-16 shrink-0"
      >
        <svg viewBox="0 0 64 64" className="size-full -rotate-90">
          <circle
            cx="32"
            cy="32"
            r={RING_RADIUS}
            fill="none"
            strokeWidth="6"
            className="stroke-primary-foreground/25"
          />
          <circle
            cx="32"
            cy="32"
            r={RING_RADIUS}
            fill="none"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={RING_LENGTH}
            strokeDashoffset={RING_LENGTH * (1 - progress / 100)}
            className="stroke-primary-foreground transition-[stroke-dashoffset] duration-500 ease-out"
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums">
          {progress}%
        </span>
      </div>
      <div className="relative flex flex-col gap-0.5">
        <p className="text-lg font-semibold">{title}</p>
        <p className="text-sm text-primary-foreground/80 tabular-nums">
          {subtitle}
        </p>
      </div>
    </section>
  )
}

function TodoItem({
  todo,
  onToggle,
  onDelete,
  onEdit,
}: {
  todo: Todo
  onToggle: () => void
  onDelete: () => void
  onEdit: (text: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(todo.text)
  // 편집 종료 후 언마운트 시 발생하는 blur가 다시 저장하지 않도록 막는다
  const editingRef = useRef(false)

  const startEdit = () => {
    setValue(todo.text)
    editingRef.current = true
    setEditing(true)
  }

  const finish = () => {
    editingRef.current = false
    setEditing(false)
  }

  const commit = () => {
    if (!editingRef.current) return
    const text = value.trim()
    // 빈 값이면 원래 텍스트 유지
    if (text && text !== todo.text) onEdit(text)
    finish()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return
    if (e.key === "Enter") commit()
    if (e.key === "Escape") finish()
  }

  return (
    <li
      className={cn(
        "group flex min-h-14 animate-in items-center gap-3 rounded-xl border bg-card px-4 shadow-xs transition-all fade-in-0 slide-in-from-top-1 hover:border-primary/30 hover:shadow-sm",
        todo.completed && "bg-muted/40 shadow-none"
      )}
    >
      <Checkbox
        checked={todo.completed}
        onCheckedChange={onToggle}
        aria-label={`${todo.text} 완료`}
      />
      {editing ? (
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={commit}
          aria-label="할 일 수정"
          autoFocus
          className="h-8 flex-1"
        />
      ) : (
        <span
          onDoubleClick={startEdit}
          className={cn(
            "flex-1 cursor-text py-2 text-sm break-all transition-colors select-none",
            todo.completed && "text-muted-foreground line-through"
          )}
        >
          {todo.text}
        </span>
      )}
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onDelete}
        aria-label={`${todo.text} 삭제`}
        // 마우스가 있는 환경에서는 올렸을 때만 보이고, 터치 화면에서는 항상 보인다
        className="text-muted-foreground opacity-100 transition-opacity group-hover:opacity-100 hover:text-destructive focus-visible:opacity-100 [@media(hover:hover)]:opacity-0"
      >
        <Trash2Icon />
      </Button>
    </li>
  )
}
