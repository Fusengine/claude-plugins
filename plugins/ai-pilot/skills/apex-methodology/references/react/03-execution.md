---
name: 03-execution
description: Implement React code following SOLID principles
prev_step: references/react/07-add-test.md
next_step: references/react/03.5-elicit.md
---

# 03 - Execution (React/Vite)

**Implement React code following plan (APEX Phase E).**

## When to Use

- After plan is complete and approved
- Follow TaskCreate task order
- Update progress as you go

---

## Execution Order

### Strict Sequence

```text
1. Interfaces/Types first
2. Tests first (RED)
3. Hooks (logic)
4. Components (presentation)
5. Integration (routes, stores)
```

---

## Code Quality Rules

### File Size (absolute)

```text
Approaching FUSE_SOLID_MAX_LINES -> Split by responsibility immediately
Never exceed FUSE_SOLID_MAX_LINES (the hook blocks it)
One responsibility per file; set no cap of your own
```

### Component Template (presentation only)

```typescript
// modules/users/components/UserCard.tsx
import type { UserCardProps } from '../src/interfaces/user.interface'
import { useUser } from '../src/queries/useUser'

/**
 * Display user information card.
 */
export function UserCard({ userId, onEdit }: UserCardProps) {
  const { user, loading } = useUser(userId)

  if (loading) return <div>Loading...</div>
  if (!user) return null

  return (
    <div className="rounded-lg border p-4">
      <h3 className="font-semibold">{user.name}</h3>
      <p className="text-muted-foreground">{user.email}</p>
      {onEdit && (
        <button onClick={() => onEdit(user.id)}>Edit</button>
      )}
    </div>
  )
}
```

### Query Template (server data, one responsibility)

Server data is loaded with TanStack Query in `queries/`, never with `useEffect` + `useState`
(rule `07-state-management`). Other hooks (`hooks/`) hold local logic only.

```typescript
// modules/users/src/queries/useUser.ts
import { useQuery } from '@tanstack/react-query'
import { userService } from '../services/user.service'

/**
 * Fetch one user; the id is part of the query key.
 */
export function useUser(id: string) {
  const { data: user, isPending: loading } = useQuery({
    queryKey: ['users', id],
    queryFn: () => userService.getById(id),
  })

  return { user, loading }
}
```

---

## React 19 Patterns

### Form with useActionState

```typescript
import { useActionState } from 'react'

function LoginForm() {
  const [error, submitAction, isPending] = useActionState(
    async (prev: string | null, formData: FormData) => {
      const result = await login(formData)
      return result.error ?? null
    },
    null
  )

  return (
    <form action={submitAction}>
      <input name="email" type="email" required />
      <button disabled={isPending}>
        {isPending ? 'Loading...' : 'Login'}
      </button>
      {error && <p className="text-red-500">{error}</p>}
    </form>
  )
}
```

### Optimistic UI

```typescript
import { useOptimistic } from 'react'

function TodoList({ todos, onAdd }: Props) {
  const [optimisticTodos, addOptimistic] = useOptimistic(
    todos,
    (state, newTodo: Todo) => [...state, newTodo]
  )

  const handleAdd = async (formData: FormData) => {
    const text = formData.get('text') as string
    addOptimistic({ id: 'temp', text, completed: false })
    await createTodo(text)
  }

  return (/* render optimisticTodos */)
}
```

---

## Import Order

```typescript
// 1. React
import { useState, useEffect } from 'react'

// 2. External packages
import { z } from 'zod'

// 3. Internal absolute (@/)
import { Button } from '@/modules/cores/components/Button'
import { cn } from '@/modules/cores/lib/utils'

// 4. Module relative
import type { UserProps } from '../src/interfaces/user.interface'
import { useUser } from '../src/queries/useUser'
```

---

## Anti-Patterns

```text
- Skip interfaces, write inline types
- Create files over `FUSE_SOLID_MAX_LINES`
- Put logic in components (extract to hooks)
- useEffect for data fetching (use loaders/Query)
- Class components
- forwardRef (use ref prop directly)
- any type
```

---

## Validation Checklist

```text
[ ] Interfaces created first
[ ] All files within `FUSE_SOLID_MAX_LINES`
[ ] JSDoc on all exports
[ ] Hooks extract logic from components
[ ] React 19 patterns used
[ ] No forbidden patterns
[ ] Local dev server works
```

---

## Task Phase (harness-managed)

Phase: `execution`. `.claude/apex/task.json` is read-only for agents and the lead: the harness maintains it (TaskCreate/TaskUpdate PostToolUse sync) and protects `.claude/apex/`, so never create or write anything there. When task tools are loaded, move the task with `TaskUpdate`; otherwise state the phase in your REPORT and keep tracking in the agents' REPORTs and `docs/decisions/`.

---

## Next Phase

-> Proceed to `03.5-elicit.md`
