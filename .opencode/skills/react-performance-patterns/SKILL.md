---
name: react-performance-patterns
description: >
  React performance optimization patterns applicable to any React project (Vite, CRA, Next.js, Remix, etc.).
  Based on Vercel Engineering guidelines, filtered to framework-agnostic rules.
  Trigger: When writing, reviewing, or refactoring React code for performance, bundle optimization, or re-render reduction.
license: MIT
metadata:
  author: gentleman-programming
  version: "2.0"
  based-on: vercel-react-best-practices
---

# React Performance Patterns

57 rules across 8 categories, filtered to framework-agnostic patterns. Applicable to any React project regardless of bundler or meta-framework.

## Rule Categories by Priority

| Priority | Category | Impact |
|----------|----------|--------|
| 1 | Eliminating Waterfalls | CRITICAL |
| 2 | Bundle Size Optimization | CRITICAL |
| 3 | Data Fetching | MEDIUM-HIGH |
| 4 | Re-render Optimization | MEDIUM |
| 5 | Rendering Performance | MEDIUM |
| 6 | JavaScript Performance | LOW-MEDIUM |
| 7 | Advanced Patterns | LOW |

## 1. Eliminating Waterfalls (CRITICAL)

- **Defer await**: Move `await` into branches where actually used
- **Parallel promises**: Use `Promise.all()` for independent async operations
- **Partial dependencies**: Start promises early, await late
- **Suspense boundaries**: Use `<Suspense>` to stream content progressively

```typescript
// WRONG — sequential waterfalls
const user = await getUser(id)
const orders = await getOrders(id)

// CORRECT — parallel
const [user, orders] = await Promise.all([getUser(id), getOrders(id)])
```

## 2. Bundle Size Optimization (CRITICAL)

- **Direct imports**: Import directly from modules, avoid barrel files (`index.ts` re-exports)
- **Dynamic imports**: Use `React.lazy()` for heavy components not needed on initial render
- **Defer third-party**: Load analytics/logging after initial render
- **Conditional loading**: Load modules only when a feature is activated
- **Preload on hover**: Preload lazy components on hover/focus for perceived speed

```typescript
// WRONG — imports everything from the barrel
import { Chart, Table, Modal } from '@/components'

// CORRECT — only imports what's needed
import { Chart } from '@/components/Chart'

// Lazy load heavy components
const HeavyEditor = React.lazy(() => import('@/components/HeavyEditor'))
```

## 3. Data Fetching (MEDIUM-HIGH)

- **SWR/React Query**: Use for automatic request deduplication and caching
- **Deduplicate event listeners**: Don't attach duplicate global listeners
- **Passive event listeners**: Use `{ passive: true }` for scroll/touch
- **LocalStorage versioning**: Version and minimize localStorage data schema

## 4. Re-render Optimization (MEDIUM)

- **Defer reads**: Don't subscribe to state only used in callbacks
- **Memoize expensive work**: Extract into `React.memo()` components
- **Hoist default props**: Declare default non-primitive props at module level
- **Primitive dependencies**: Use primitive values in effect dependencies
- **Derived state**: Subscribe to derived booleans, not raw values
- **No effects for derived state**: Derive state during render, not in useEffect
- **Functional setState**: Use `setState(prev => ...)` for stable callbacks
- **Lazy state init**: Pass function to `useState` for expensive initial values
- **Skip memo for primitives**: Don't useMemo for simple expressions
- **Move effect to event**: Put interaction logic in event handlers, not effects
- **Transitions**: Use `startTransition` for non-urgent updates
- **Refs for transient values**: Use `useRef` for frequently changing values that don't need re-renders

```typescript
// WRONG — re-renders on every count change just for the callback
const count = useStore((s) => s.count)
const handleClick = () => log(count)

// CORRECT — read in the callback, not in render
const handleClick = () => log(useStore.getState().count)
```

## 5. Rendering Performance (MEDIUM)

- **Animate wrappers**: Animate a `<div>` wrapper, not the SVG element directly
- **Content-visibility**: Use `content-visibility: auto` for long lists
- **Hoist static JSX**: Extract static JSX outside component functions
- **SVG precision**: Reduce SVG coordinate precision (2 decimal places)
- **Conditional render**: Use ternary `? :` not `&&` for conditional rendering (avoids rendering `0` or `""`)
- **useTransition for loading**: Prefer `useTransition` over useState for loading states

```typescript
// WRONG — renders "0" when count is 0
{count && <Badge>{count}</Badge>}

// CORRECT
{count > 0 ? <Badge>{count}</Badge> : null}
```

## 6. JavaScript Performance (LOW-MEDIUM)

- **Batch DOM/CSS**: Group CSS changes via classes or `cssText`
- **Map for lookups**: Build `Map` for repeated lookups instead of array.find()
- **Cache property access**: Cache object properties in hot loops
- **Cache function results**: Cache expensive results in module-level Map
- **Combine iterations**: Combine multiple filter/map into single reduce
- **Length check first**: Check array length before expensive comparison
- **Early exit**: Return early from functions
- **Hoist RegExp**: Declare RegExp outside loops
- **Set for lookups**: Use `Set` for O(1) membership checks
- **toSorted()**: Use `toSorted()` for immutable sorting

## 7. Advanced Patterns (LOW)

- **Event handler refs**: Store event handlers in refs to avoid re-subscriptions
- **Init once**: Initialize expensive singletons once per app load
- **useLatest**: Create `useLatest` hook for stable callback references
