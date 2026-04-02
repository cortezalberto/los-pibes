---
name: admin-crud-page
description: >
  Standardizes admin/dashboard CRUD pages with consistent React 19 hooks, Zustand selectors, and form patterns.
  Trigger: When creating any CRUD page in an admin panel or dashboard (list + create/edit/delete).
license: Apache-2.0
metadata:
  author: gentleman-programming
  version: "2.0"
---

## When to Use

- Creating a new admin/dashboard page with CRUD operations
- Adding list + create/edit/delete functionality
- Any page that manages a resource with a table, modal form, and delete confirmation

## Critical Patterns

### 1. Required Hook Trio (NEVER use raw useState for these)

| Need | Hook | Description |
|------|------|-------------|
| Modal state + form data | `useFormModal<FormData, Entity>` | Manages open/close, form data, selected item |
| Delete confirmation state | `useConfirmDialog<Entity>` | Manages confirm dialog open/close with item |
| Pagination | `usePagination(sortedItems)` | Handles page calculation from sorted data |

### 2. React 19 Form Submission — useActionState (NEVER useState + handler)

Use `useActionState` for all form submissions. See `react19-form-pattern` skill for details.

### 3. Zustand — Selectors always, useShallow for filtered arrays

Never destructure from a store call. See `zustand-store-pattern` skill for details.

### 4. Scoped entities (optional)

If the entity belongs to a parent scope (e.g., a category, a branch, a team):
- Show a "select scope first" card when no scope is selected
- Filter data using the selected scope
- Pass scope ID to create form as initial data

### 5. Loading skeleton

Show a `<TableSkeleton>` while the store's `isLoading` flag is true, not an empty table.

### 6. Column definitions

Define `columns: TableColumn<Entity>[]` with `useMemo`. Include dialog objects (not their methods) in deps to satisfy the React Compiler.

---

## Mandatory Page Structure

```
useDocumentTitle
store selectors (never destructure)
scope selectors (if scoped)
permission checks
useFormModal + useConfirmDialog
useEffect → fetch on scope change (if scoped)
useMemo → filter by scope (if scoped)
useMemo → sort
usePagination
useActionState (submitAction + useCallback)
state.isSuccess guard → modal.close()
openCreate / openEdit handlers (useCallback)
handleDelete handler (useCallback, async)
columns (useMemo)
--- guard: !selectedScope → fallback card ---
return JSX:
  <PageLayout actions={...}>
    <Card>
      {isLoading ? <TableSkeleton> : <Table>}
      <Pagination>
    </Card>
    <Modal footer={Cancel + Submit}>
      <form id="entity-form" action={formAction}>
        ... form fields ...
      </form>
    </Modal>
    <ConfirmDialog />
  </PageLayout>
```

---

## Code Examples

### Hook trio setup

```typescript
const modal = useFormModal<EntityFormData, Entity>(initialFormData)
const deleteDialog = useConfirmDialog<Entity>()
const {
  paginatedItems, currentPage, totalPages,
  totalItems, itemsPerPage, setCurrentPage,
} = usePagination(sortedItems)
```

### Scoped guard

```typescript
if (!selectedScopeId) {
  return (
    <PageLayout title="Entities" description="Select a scope to view entities">
      <Card className="text-center py-12">
        <p>Select a scope first to manage entities.</p>
      </Card>
    </PageLayout>
  )
}
```

### Columns with correct deps

```typescript
const columns: TableColumn<Entity>[] = useMemo(
  () => [
    { key: 'name', label: 'Name', render: (item) => <span>{item.name}</span> },
    { key: 'status', label: 'Status', render: (item) =>
      item.is_active ? <Badge variant="success">Active</Badge> : <Badge variant="danger">Inactive</Badge>
    },
    { key: 'actions', label: 'Actions', render: (item) => (
      <div className="flex gap-1">
        <Button variant="ghost" size="sm" onClick={() => openEdit(item)} aria-label={`Edit ${item.name}`}>
          <Pencil className="w-4 h-4" aria-hidden="true" />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => deleteDialog.open(item)} aria-label={`Delete ${item.name}`}>
          <Trash2 className="w-4 h-4" aria-hidden="true" />
        </Button>
      </div>
    )},
  ],
  // CORRECT: use deleteDialog object, not deleteDialog.open
  [openEdit, deleteDialog]
)
```

---

## Checklist Before Submitting a New CRUD Page

- [ ] `useFormModal` used (no raw `useState` for modal/form state)
- [ ] `useConfirmDialog` used (no raw `useState` for delete dialog)
- [ ] `usePagination` used
- [ ] `useActionState` used for form submission
- [ ] Zustand store accessed via selectors (no destructuring)
- [ ] Filtered arrays use `useShallow` or `useMemo`
- [ ] `deleteDialog` object (not `.open`) in `useMemo` column deps
- [ ] `<TableSkeleton>` shown while `isLoading`
- [ ] Scope guard shown when no scope selected (if applicable)
- [ ] `aria-label` on all icon-only buttons
- [ ] `aria-hidden="true"` on all decorative icons
