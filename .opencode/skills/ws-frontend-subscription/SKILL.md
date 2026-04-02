---
name: ws-frontend-subscription
description: >
  Patterns for subscribing React components to WebSocket/real-time events without memory leaks.
  Trigger: When connecting any React component or Zustand store to WebSocket events via ws.on(), socket.on(), or any real-time event subscription in a React frontend.
license: Apache-2.0
metadata:
  author: gentleman-programming
  version: "2.0"
allowed-tools: Read, Edit, Write, Glob, Grep
---

## When to Use

- Adding a new component that needs to react to real-time WebSocket events
- Adding a new `useEffect` that calls `ws.on(...)` or `socket.on(...)`
- Reviewing or refactoring existing WS subscriptions in any React project
- Connecting a Zustand store action to a WS event listener inside a React component

---

## Critical Patterns

### 1. The Ref Pattern (MANDATORY — prevents listener accumulation)

Every WS subscription in a React component MUST follow this two-effect structure:

```typescript
import { useRef, useEffect } from 'react'
import { wsService } from '@/services/websocket'

function MyComponent() {
  const handleEvent = (event: WSEvent) => {
    // Uses fresh props/state — ref keeps this up-to-date
    if (event.type === 'ORDER_UPDATED') {
      doSomething(event)
    }
  }

  // Effect 1: sync the ref on EVERY render (no deps needed — intentional)
  const handleEventRef = useRef(handleEvent)
  useEffect(() => {
    handleEventRef.current = handleEvent
  })

  // Effect 2: subscribe ONCE — empty deps array is correct here
  useEffect(() => {
    const unsubscribe = wsService.on('*', (e) => handleEventRef.current(e))
    return unsubscribe  // Cleanup on unmount
  }, [])

  return <div>...</div>
}
```

**Why two effects?**
- Effect 1 (no deps) runs after every render and updates the ref to point at the latest version of `handleEvent` — which closes over the latest props and state.
- Effect 2 (empty deps) subscribes exactly once. It calls `handleEventRef.current` so it always invokes the latest handler without ever re-subscribing.

Without this pattern, adding `handleEvent` to Effect 2's deps causes a new subscription on every render -> listener accumulation -> duplicate event processing and memory leaks.

---

### 2. Subscribe to Specific Event Types

Prefer subscribing to a specific event type over `'*'` when the component only cares about one event. This reduces unnecessary callback invocations:

```typescript
useEffect(() => {
  const unsubscribe = wsService.on('ORDER_UPDATED', (e) => handleEventRef.current(e))
  return unsubscribe
}, [])
```

When the component needs to handle multiple but not all events, use `'*'` and filter inside the handler:

```typescript
const handleEvent = (event: WSEvent) => {
  switch (event.type) {
    case 'ORDER_UPDATED':
      handleOrderUpdate(event)
      break
    case 'ORDER_CANCELLED':
      handleOrderCancel(event)
      break
    // Ignore all other event types
  }
}
```

---

### 3. Scoped Filtering (multi-tenant or multi-context apps)

When working with apps that have multiple contexts (e.g., branches, tenants, rooms), always filter events by the active context to avoid processing events from other scopes:

```typescript
useEffect(() => {
  const unsubscribe = wsService.onFiltered(
    activeContextId,
    '*',
    (e) => handleEventRef.current(e)
  )
  return unsubscribe
}, [activeContextId])  // Re-subscribe when context changes — this is the ONLY valid non-empty deps case
```

Note: when a context ID is in deps, ensure the value has a stable reference (primitive or `useShallow`) to prevent infinite re-subscription loops.

---

### 4. Throttled Subscriptions (high-traffic event types)

For event types that fire rapidly, use throttled subscriptions to prevent excessive re-renders:

```typescript
useEffect(() => {
  const unsubscribe = wsService.onThrottled(
    'LIVE_METRICS',
    (e) => handleEventRef.current(e),
    100  // ms throttle window
  )
  return unsubscribe
}, [])
```

---

### 5. Token Refresh for Authenticated WS Connections

For apps with authenticated WebSocket connections, proactively refresh the auth token before it expires to prevent connection drops:

```typescript
// When initializing the WS connection:
wsService.setTokenRefreshCallback(async () => {
  const newToken = await authAPI.refresh()
  return newToken
})
await wsService.connect(token)
```

The service should parse the token expiration, schedule a refresh before expiry, and call `updateToken()` which does a clean reconnect preserving all existing listeners.

---

### 6. Connection State Subscription

To react to connect/disconnect events (e.g., show an offline banner):

```typescript
useEffect(() => {
  const unsubscribe = wsService.onConnectionChange((isConnected) => {
    setIsOnline(isConnected)
  })
  return unsubscribe
}, [])
```

---

### 7. Async Mount Guard (when WS event triggers an async operation)

If the event handler kicks off an async fetch, guard against setting state after unmount:

```typescript
const handleEvent = useCallback((event: WSEvent) => {
  fetchAdditionalData(event.payload.id).then((data) => {
    // Guard: prefer dispatching to a Zustand store action instead
    store.setExtraData(data)
  })
}, [])
```

**Preferred approach:** dispatch to a Zustand store action and let the store handle async state. Keeps components thin and avoids the mount-guard complexity entirely.

---

## Anti-Patterns (NEVER do these)

| Anti-Pattern | Problem | Fix |
|---|---|---|
| `useEffect(() => { ws.on(...handler) }, [handler])` | Re-subscribes on every render -> listener accumulation | Use ref pattern — subscribe once with `[]` deps |
| `useEffect(() => { ws.on(...) })` (no return) | Listener is never removed -> memory leak on unmount | Always `return unsubscribe` |
| `useEffect(() => { ws.on('*', handler); ws.on('ORDER_UPDATED', handler) }, [])` | Duplicate calls -> handler fires twice for matching events | Subscribe once to `'*'` and filter, or subscribe once per event type |
| Calling `ws.on()` outside `useEffect` (at render time) | Subscribes on every render without cleanup | Always wrap in `useEffect` |
| Forgetting `return unsubscribe` when a context ID is in deps | Old listener leaks when context changes | `return unsubscribe` runs cleanup before re-subscribing |

---

## Service API Quick Reference

A well-designed WS service should expose these methods:

| Method | Signature | When to use |
|---|---|---|
| `on` | `(type \| '*', cb) => unsubscribe` | Single event or all events |
| `onFiltered` | `(contextId, type \| '*', cb) => unsubscribe` | Multi-tenant: filter by context |
| `onThrottled` | `(type \| '*', cb, delayMs?) => unsubscribe` | High-frequency events |
| `onConnectionChange` | `(cb: (isConnected) => void) => unsubscribe` | Offline/online banner |
| `onMaxReconnect` | `(cb: () => void) => unsubscribe` | Show "reconnection failed" UI |

All methods return a cleanup function — always assign it and return it from `useEffect`.
