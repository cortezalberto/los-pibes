---
name: react19-form-pattern
description: >
  Standardizes form handling using React 19's useActionState hook.
  Trigger: When creating or refactoring form components in any React 19 project.
license: Apache-2.0
metadata:
  author: gentleman-programming
  version: "2.0"
---

## When to Use

- Creating any new form component (create/edit modal, standalone form)
- Refactoring an existing form that uses `useState` + manual handlers
- Any page that submits user input to a store or API

## Critical Patterns

### NEVER use the old pattern

```typescript
// WRONG — do not do this
const [formData, setFormData] = useState({ name: '' })
const [errors, setErrors] = useState({})
const [isLoading, setIsLoading] = useState(false)

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  setIsLoading(true)
  // ...
}
```

### ALWAYS use useActionState

```typescript
import { useActionState, useCallback } from 'react'

interface FormState<T = Record<string, unknown>> {
  errors?: Partial<Record<keyof T, string>>
  message?: string
  isSuccess?: boolean
}

const submitAction = useCallback(
  async (_prevState: FormState<MyFormData>, formData: FormData): Promise<FormState<MyFormData>> => {
    // 1. Extract typed fields from FormData
    const data: MyFormData = {
      name: formData.get('name') as string,
      count: parseInt(formData.get('count') as string, 10) || 0,
      is_active: formData.get('is_active') === 'on',
    }

    // 2. Validate via centralized validator — never inline
    const validation = validateMyEntity(data)
    if (!validation.isValid) {
      return { errors: validation.errors, isSuccess: false }
    }

    // 3. Call store action or API
    try {
      if (editingItem) {
        await updateItem(editingItem.id, data)
      } else {
        await createItem(data)
      }
      return { isSuccess: true, message: 'Saved successfully' }
    } catch (error) {
      return { isSuccess: false, message: `Error: ${error}` }
    }
  },
  [editingItem, updateItem, createItem]
)

const [state, formAction, isPending] = useActionState<FormState<MyFormData>, FormData>(
  submitAction,
  { isSuccess: false }
)
```

### Modal close on success

```typescript
// After useActionState — NOT inside the action function
if (state.isSuccess && modal.isOpen) {
  modal.close()
}
```

### JSX — form wiring

```tsx
// form uses action={formAction}, NOT onSubmit
<form id="my-entity-form" action={formAction}>
  <input name="name" defaultValue={editingItem?.name ?? ''} />
  {state.errors?.name && (
    <span className="text-red-400 text-sm">{state.errors.name}</span>
  )}
</form>

// Submit button uses isPending
<button type="submit" form="my-entity-form" disabled={isPending}>
  {isPending ? 'Saving...' : 'Save'}
</button>
```

## FormData Extraction Reference

| Field type | Extraction pattern |
|------------|-------------------|
| string | `formData.get('field') as string` |
| number (int) | `parseInt(formData.get('field') as string, 10) \|\| 0` |
| number (float) | `parseFloat(formData.get('field') as string) \|\| 0` |
| boolean (checkbox) | `formData.get('field') === 'on'` |

Always use `parseInt(value, 10)` — never omit the radix.

## Validation Rules

- Validation lives in a centralized file (e.g., `src/utils/validation.ts`) — one function per entity
- Never write validation logic inside the action function
- Validation errors are `Partial<Record<keyof T, string>>` — one message per field

## useCallback Dependency Rules

Wrap `submitAction` in `useCallback`. Dependencies must include every store action and piece of state the action reads.

## Common Mistakes

| Mistake | Correct approach |
|---------|-----------------|
| `onSubmit` + `e.preventDefault()` | Use `action={formAction}` on `<form>` |
| Inline validation logic | Call centralized `validateX(data)` |
| `useState` for loading | Use `isPending` from `useActionState` |
| Closing modal inside action | Close via `if (state.isSuccess && modal.isOpen)` outside the action |
| `parseInt` without radix | Always `parseInt(value, 10)` |
