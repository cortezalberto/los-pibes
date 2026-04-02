---
name: zustand-store-pattern
description: >
  Enforces correct Zustand 5 patterns for React frontend stores.
  Trigger: When creating or modifying any Zustand store, adding selectors, or consuming store state in React components.
license: Apache-2.0
metadata:
  author: gentleman-programming
  version: "2.0"
---

## When to Use

- Creating a new Zustand store
- Adding selectors or modifying existing store selectors
- Consuming store state in any React component
- Adding `persist()` middleware to a store
- Refactoring a store to modular structure

---

## Critical Patterns

### 1. NEVER destructure from store — causes infinite re-renders

```typescript
// FORBIDDEN — new object reference on every render = infinite loop
const { items } = useStore()

// REQUIRED — subscribe to a single value via selector
const items = useStore(selectItems)
const addItem = useStore((s) => s.addItem)
```

### 2. useShallow is MANDATORY for object/array selectors

```typescript
import { useShallow } from 'zustand/react/shallow'

// REQUIRED — grouped actions as object
export const useCartActions = () =>
  useStore(
    useShallow((state) => ({
      addItem: state.addItem,
      removeItem: state.removeItem,
      clearCart: state.clearCart,
    }))
  )

// REQUIRED — filtered array inside selector
const activeItems = useStore(
  useShallow((state) => state.items.filter((i) => i.is_active))
)
```

**Decision table:**

| Selector returns | Use |
|-----------------|-----|
| Primitive (string, number, boolean) | Plain selector |
| Single state slice (array already in state) | Plain selector |
| Object literal `{ a, b, c }` | `useShallow` |
| Filtered/mapped array | `useShallow` OR `useMemo` |
| Derived numeric value (reduce) | Plain selector (returns primitive) |

### 3. useMemo for derived values already extracted from state

```typescript
// CORRECT — derive inside hook with useMemo
export const useOrderHistoryData = () => {
  const orders = useStore((state) => state.orders)
  const pendingOrders = useMemo(
    () => orders.filter((o) => o.status === 'pending'),
    [orders]
  )
  return { orders, pendingOrders }
}

// WRONG — filter inside plain selector creates new reference
const pendingOrders = useStore((state) => state.orders.filter(...))
```

### 4. Stable EMPTY_ARRAY references for nullable fallbacks

```typescript
// At module top level
const EMPTY_ITEMS: Item[] = []

// CORRECT — stable reference
export const useItems = () =>
  useStore((state) => state.session?.items ?? EMPTY_ITEMS)

// WRONG — new [] on every render
export const useItems = () =>
  useStore((state) => state.session?.items ?? [])
```

### 5. persist() with versioning

```typescript
import { STORAGE_KEYS, STORE_VERSIONS } from '@/utils/constants'

export const useMyStore = create<MyState>()(
  persist(
    (set, get) => ({ ... }),
    {
      name: STORAGE_KEYS.MY_STORE,
      version: STORE_VERSIONS.MY_STORE,
      migrate: (persistedState: unknown, version: number) => {
        if (!persistedState || typeof persistedState !== 'object') {
          return { items: [] }
        }
        const state = persistedState as { items?: unknown }
        if (!Array.isArray(state.items)) {
          return { items: [] }
        }
        let items = state.items
        if (version < 2) {
          items = items.map((i) => ({ ...i, newField: i.newField ?? defaultValue }))
        }
        return { items } as MyState
      },
    }
  )
)
```

**Migration type safety rules:**
- Parameter type is always `unknown` — never `any`
- Add type guard before casting
- Return early with safe defaults on validation failure

---

## File Organization

### Simple store (flat, few selectors)

```
src/stores/
└── myStore.ts        # create(), selectors, types all in one file
```

### Complex store (modular structure)

```
src/stores/myStore/
├── store.ts          # create() call only
├── selectors.ts      # All selector hooks
├── helpers.ts        # Pure utility functions (no React, no Zustand imports)
└── types.ts          # TypeScript interfaces
```

---

## Store Definition Template

```typescript
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface MyState {
  items: Item[]
  isLoading: boolean
  addItem: (item: Item) => void
  removeItem: (id: string) => void
  reset: () => void
}

const EMPTY_ITEMS: Item[] = []

export const useMyStore = create<MyState>()(
  persist(
    (set, get) => ({
      items: EMPTY_ITEMS,
      isLoading: false,
      addItem: (item) => set((state) => ({ items: [...state.items, item] })),
      removeItem: (id) =>
        set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
      reset: () => set({ items: EMPTY_ITEMS, isLoading: false }),
    }),
    { name: 'my-store', version: 1 }
  )
)

export const selectItems = (s: MyState) => s.items
export const selectIsLoading = (s: MyState) => s.isLoading
```

---

## Component Usage Template

```typescript
import { useMyStore, selectItems } from '@/stores/myStore'
import { useShallow } from 'zustand/react/shallow'

function MyComponent() {
  // Single value — plain selector
  const items = useMyStore(selectItems)
  const isLoading = useMyStore((s) => s.isLoading)

  // Single action — inline selector
  const addItem = useMyStore((s) => s.addItem)

  // Multiple actions — useShallow
  const { addItem, removeItem } = useMyStore(
    useShallow((s) => ({ addItem: s.addItem, removeItem: s.removeItem }))
  )

  // Filtered list — useShallow
  const activeItems = useMyStore(
    useShallow((s) => s.items.filter((i) => i.is_active))
  )

  // Derived value from stable slice — useMemo
  const total = useMemo(
    () => items.reduce((sum, i) => sum + i.price, 0),
    [items]
  )
}
```

---

## Checklist Before Committing

- [ ] No `const { x } = useStore()` destructuring anywhere
- [ ] Object-returning selectors use `useShallow`
- [ ] Filtered/mapped arrays use `useShallow` or `useMemo`
- [ ] Nullable array fallbacks use module-level `EMPTY_*` constants
- [ ] Persisted stores have `version` set
- [ ] `migrate` function uses `unknown` type, not `any`
- [ ] Complex stores use modular folder structure
- [ ] `helpers.ts` has no React or Zustand imports (pure functions only)
