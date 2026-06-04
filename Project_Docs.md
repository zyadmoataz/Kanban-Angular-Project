# 🎓 Angular Master Guide: Kanban Task Management Web App

Welcome! This guide serves as your comprehensive textbook and documentation for the **Kanban Task Management Web App**. It is designed to explain every core Angular concept used in this project in a simple, straightforward way (aligned with the simplicity of the `angular-course` repository), showing how these concepts translate from React and **why** we used them in this specific app.

---

## 📁 1. Project Folder Structure & Naming Conventions

To keep our codebase clean and maintainable, we separate concerns into three distinct layers: **Core**, **Features**, and **Shared**.

```
src/app/
├── core/                         # Singleton Layer (Services, Models, Global state)
│   ├── models/                   # Type definitions (e.g., board.model.ts)
│   └── services/                 # Central state controllers (e.g., board.service.ts, theme.service.ts)
│
├── shared/                       # Reusable UI Layer (UI components, Directives, Pipes)
│   ├── components/               # Generic UI overlays (e.g., modal.component.ts, dropdown.component.ts)
│   ├── directives/               # DOM event & style modifiers (e.g., drag-highlight.directive.ts)
│   └── pipes/                    # Content formatters (e.g., subtask-summary.pipe.ts, truncate.pipe.ts)
│
└── features/                     # Feature Layer (Page templates and structures)
    └── kanban/                   # Kanban core layouts
        ├── board/                # Main kanban canvas (columns & task cards)
        ├── header/               # Top header actions (add task, board actions)
        └── sidebar/              # Desktop collapsible navigation links & theme toggle
```

### 🏷️ Naming Conventions Used
- **Filenames**: Always use lowercase, kebab-case (dashed), representing the element type (e.g., `board.service.ts`, `drag-highlight.directive.ts`, `board.component.html`).
- **Class Names**: Use PascalCase appended with the type suffix (e.g., `BoardService`, `DragHighlightDirective`, `BoardComponent`).
- **Selects / Tags**: Use lowercase, kebab-case prefixed (e.g., `<app-board>`, `<app-modal>`).

---

## 🏛️ 2. Core Concepts Explained

Below is a detailed breakdown of each Angular concept used in our project, explained in an easy-to-understand way with React comparisons.

### 1. Standalone Components
*   **What is it?** Self-contained, modular blocks of UI that declare their own HTML, styles, and dependencies directly, without needing to be registered in a legacy `NgModule`.
*   **React Equivalent**: A standard React component file that imports its own sub-components and libraries directly.
*   **Why we used it here**: Standalone components (standard since Angular 18+) eliminate the boilerplate of `app.module.ts`. Every component (like `BoardComponent` or `ModalComponent`) declares its imports array directly, making dependency tracking clear.

```typescript
@Component({
  selector: 'app-board',
  standalone: true,
  imports: [DragHighlightDirective, SubtaskSummaryPipe], // Local imports
  templateUrl: './board.component.html'
})
export class BoardComponent { ... }
```

---

### 2. Signals (`signal`, `computed`, `effect`)
*   **What is it?** A reactive value wrapper that automatically tracks where it is read, notifying the framework of updates to keep the DOM in sync.
*   **React Equivalent**: `useState` for local state, and the concept of direct dependencies like `useMemo` for derived states.
*   **Why we used it here**:
    - **`signal()`**: Used for local UI states (e.g., `isAddTaskModalOpen`, `sidebarHidden`) and shared arrays (e.g., `boards`, `selectedBoardIndex`). Changing a signal updates only the affected HTML elements, yielding pinpoint performance.
    - **`computed()`**: Used to derive state without manual updates. For example, `selectedBoard` is derived from `boards` and `selectedBoardIndex`. It is cached, meaning it only recalculates if either dependency changes.
    - **`effect()`**: Runs side-effects. We use it to automatically synchronize the boards list to `localStorage` whenever the `boards` signal updates, ensuring progress is never lost.

```typescript
// Signal declaration
isBoardModalOpen = signal<boolean>(false);

// Computed derivation (React useMemo equivalent)
selectedBoard = computed(() => {
  const list = this.boards();
  const idx = this.selectedBoardIndex();
  return list.length > 0 ? list[idx] : null;
});

// Effect for local storage syncing
effect(() => {
  localStorage.setItem('kanban-boards', JSON.stringify(this.boards()));
});
```

---

### 3. Dependency Injection & `inject()`
*   **What is it?** A design pattern where class dependencies (like services) are supplied by the framework rather than created manually. The `inject()` function is the modern API used to retrieve these dependencies from the lookup tree.
*   **React Equivalent**: React's Context API (`useContext`), but configured globally with hierarchical overrides.
*   **Why we used it here**: We inject `BoardService` and `ThemeService` into components (like `BoardComponent`, `HeaderComponent`, and `SidebarComponent`). This isolates data-fetching and state-manipulation from the UI components. Since the services are singletons, every component interacts with the same central state.

```typescript
export class HeaderComponent {
  // inject() resolves the shared singleton instance of BoardService
  protected readonly boardService = inject(BoardService);
}
```

---

### 4. Component Communication (`input()` & `output()`)
*   **What is it?** APIs to pass data from a parent component down to a child (`input()`) and bubble events from a child component back up to a parent (`output()`).
*   **React Equivalent**: Passing props down, and passing callback functions down.
*   **Why we used it here**:
    - **`input()`**: Standardized as read-only signals. We pass configuration flags (like `sidebarHidden` and `mobileSidebarOpen`) to child components.
    - **`output()`**: Used for raising events. For example, when a card is clicked inside `BoardComponent`, it emits `openTaskDetails.emit({ task, columnName })` back to the parent shell (`app.ts`) to open the task details modal.

```typescript
// Child component inputs and outputs
export class HeaderComponent {
  sidebarHidden = input<boolean>(false); // Prop Input
  openAddTaskModal = output<void>();     // Event Output callback

  onAddTaskClick() {
    this.openAddTaskModal.emit(); // Bubble event up
  }
}
```

---

### 5. Custom Directives (`appDragHighlight`)
*   **What is it?** Classes marked with `@Directive` that allow you to attach custom behaviors or styling to elements in the DOM.
*   **React Equivalent**: Custom React hooks combined with ref bindings, or element modifiers.
*   **Why we used it here**: We created `DragHighlightDirective` to listen to Native HTML5 drag events on columns. When a user drags a task card over a column, it dynamically adds visual border and background highlights (`bg-main-purple/5`, `border-dashed`) and removes them when the drag leaves.
*   **Why a Directive?** It encapsulates DOM events (`dragenter`, `dragleave`) and styles in a single, reusable class. Instead of duplicating state variables and handlers in every column container inside the `BoardComponent` class, we declare `<div appDragHighlight ...>` in our template.

```typescript
@Directive({
  selector: '[appDragHighlight]',
  standalone: true,
  host: {
    '(dragenter)': 'onDragEnter($event)',
    '(dragleave)': 'onDragLeave($event)',
    '(drop)': 'onDrop($event)'
  }
})
export class DragHighlightDirective {
  private readonly el = inject(ElementRef);

  onDragEnter(event: DragEvent) {
    event.preventDefault();
    this.el.nativeElement.classList.add('bg-main-purple/5', 'border-2', 'border-dashed', 'border-main-purple');
  }
  // ...
}
```

---

### 6. Custom Pipes (`subtaskSummary` & `truncate`)
*   **What is it?** Classes marked with `@Pipe` that format template values directly inside HTML bindings.
*   **React Equivalent**: A helper utility function called inside JSX templates.
*   **Why we used it here**:
    - **`subtaskSummary`**: Takes a task object and formats its checked items (e.g. `{{ task | subtaskSummary }}` -> `"2 of 5 subtasks"`).
    - **`truncate`**: Safely trims long description fields.
*   **Why a Pipe?** Using inline logic or component helper methods in templates runs on every single change detection cycle, slowing down pages. Pipes marked as `pure: true` cache their results, re-executing **only** if the input data reference changes, yielding a massive performance boost.

```typescript
@Pipe({
  name: 'subtaskSummary',
  standalone: true,
  pure: true // Cache results
})
export class SubtaskSummaryPipe implements PipeTransform {
  transform(task: Task | null | undefined): string {
    if (!task || !task.subtasks || task.subtasks.length === 0) return '0 of 0 subtasks';
    const completed = task.subtasks.filter(s => s.isCompleted).length;
    return `${completed} of ${task.subtasks.length} subtasks`;
  }
}
```

---

### 7. Reactive Forms & `FormArray`
*   **What is it?** A programmatic, model-driven approach to managing forms. `FormArray` is a structural class that tracks an array of form controls (like dynamic text inputs).
*   **React Equivalent**: Formik or React Hook Form.
*   **Why we used it here**: We used Reactive Forms to create/edit boards and tasks. Since boards have dynamic columns (Todo, Doing, Done, etc.) and tasks have dynamic subtasks, we utilized `FormArray` to push/remove input controls on the fly without complex string manipulation.

```typescript
// FormGroup initialized with FormArray
this.boardForm = this.fb.group({
  name: ['', Validators.required],
  columns: this.fb.array([]) // FormArray handles dynamic column inputs
});
```

---

## 🎛️ 3. Native HTML5 Drag and Drop Mechanism

To keep this project aligned with the simple patterns of `angular-course` and avoid heavy external dependencies, we implemented drag-and-drop using the browser's native HTML5 Drag and Drop API.

### How it works step-by-step:
1.  **Draggable Attribute**: We mark cards with `draggable="true"` so the browser allows dragging them.
2.  **Starting Drag (`onDragStart`)**: When a user drags a card, the starting column index (`fromColumn`) and the card's original index (`fromIndex`) are stringified and stored inside the browser's `dataTransfer` package:
    ```typescript
    onDragStart(event: DragEvent, task: Task, fromColumn: string, fromIndex: number) {
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', JSON.stringify({ title: task.title, fromColumn, fromIndex }));
      }
    }
    ```
3.  **Permitting Drop Targets (`onDragOver`)**: Normally, dropping is disabled by the browser. We bind `(dragover)="onDragOver($event)"` to override this default behavior.
4.  **Handling Drop (`onDrop`)**: When a user releases a card over a column or another card:
    - We call `event.stopPropagation()` to prevent the drop event from bubbling up (e.g. dropping on a specific card shouldn't trigger the general column dropzone event).
    - We retrieve the JSON payload and execute `boardService.moveTask(title, fromColumn, targetColumn, targetIndex)`.
5.  **State Reordering**: `BoardService` removes the task from its old index and uses `splice` to inject it into its new index position (even in the same column), achieving seamless reordering!
