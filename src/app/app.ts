import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { BoardService } from './core/services/board.service';
import { ThemeService } from './core/services/theme.service';
import { Task } from './core/models/board.model';
import { HeaderComponent } from './features/kanban/header/header.component';
import { SidebarComponent } from './features/kanban/sidebar/sidebar.component';
import { BoardComponent } from './features/kanban/board/board.component';
import { ModalComponent } from './shared/components/modal/modal.component';
import { DropdownComponent } from './shared/components/dropdown/dropdown.component';
import { SubtaskSummaryPipe } from './shared/pipes/subtask-summary.pipe';


// WHY IT'S HERE: This acts as the root orchestrator of the entire application UI layout.
// WHAT HAPPENS WITHOUT IT: The app will fail to load as there is no entry shell to mount.

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    ReactiveFormsModule, 
    HeaderComponent, 
    SidebarComponent, 
    BoardComponent, 
    ModalComponent, 
    DropdownComponent, 
    SubtaskSummaryPipe,
  ],
  templateUrl: './app.html',
  styleUrls: [],
})
export class App {
  // --- INJECTING SERVICES ---
  protected readonly boardService = inject(BoardService); 
  protected readonly themeService = inject(ThemeService); 
  private readonly fb = inject(FormBuilder); 

  
  // WHY IT'S HERE: Modern reactive signals. If we update their values, only the affected HTML elements re-render.
  sidebarHidden = signal<boolean>(false); // Tracks if desktop sidebar is hidden.
  mobileSidebarOpen = signal<boolean>(false); // Tracks if mobile drawer menu is slide open.

  // --- MODAL DIALOG TOGGLES ---
  isAddTaskModalOpen = signal<boolean>(false); // Toggles Add Task popup.
  isBoardModalOpen = signal<boolean>(false); // Toggles Add/Edit Board popup.
  isDeleteBoardModalOpen = signal<boolean>(false); // Toggles Delete Board confirmation.
  isTaskDetailsModalOpen = signal<boolean>(false); // Toggles Task Details details popup.
  isDeleteTaskModalOpen = signal<boolean>(false); // Toggles Delete Task confirmation.

  // --- CONTEXT SIGNALS ---
  // WHY IT'S HERE: Stores reference to the specific task card clicked for the details/edit forms.
  activeTask = signal<Task | null>(null); // Reference to active task.
  activeTaskColumnName = signal<string>(''); // Reference to the column name where active task resides.

  // WHY IT'S HERE: Determines if the opened Board modal should save as a new Board or update an existing one.
  isEditingBoard = signal<boolean>(false);
  isEditingTask = signal<boolean>(false);

  // --- REACTIVE FORMS STATE ---
  // WHY IT'S HERE: Holds form values, validations, and dynamic array inputs.
  // WHAT HAPPENS WITHOUT IT: Dynamic columns/subtasks become buggy and difficult to manage.
  // ALTERNATIVE: Angular Template-driven forms (ngModel). Reactive Forms are much safer and easier to test.
  boardForm!: FormGroup; // Declares the board Form group structure.
  taskForm!: FormGroup; // Declares the task Form group structure.

  // Constructor boots up dynamic form templates when class is initialized.
  constructor() {
    this.initForms(); // Calls helper to set up form structural controls.
  }

  // Setups empty FormGroups for Boards and Tasks.
  private initForms() {
    this.boardForm = this.fb.group({
      name: ['', Validators.required], // Name field: default value empty, marked as REQUIRED.
      columns: this.fb.array([]), // FormArray holds the list of column inputs dynamically.
    });

    this.taskForm = this.fb.group({
      title: ['', Validators.required], // Title: default empty, marked as REQUIRED.
      description: [''], // Description: optional field.
      subtasks: this.fb.array([]), // FormArray holds subtask input inputs dynamically.
      status: ['', Validators.required], // Status: default empty, marked as REQUIRED.
    });
  }

  // --- DYNAMIC FORM INPUT GETTERS ---
  // WHY IT'S HERE: Typecasts controls so that the HTML can safely loop over the dynamic form lists.
  get boardColumns(): FormArray {
    return this.boardForm.get('columns') as FormArray; 
  }

  get taskSubtasks(): FormArray {
    return this.taskForm.get('subtasks') as FormArray; // Returns subtasks list as a strongly typed FormArray.
  }

  // --- BOARD HANDLING METHODS ---

  openAddBoardModal() {
    // WHY WE DO THIS: Tells the form we are starting a fresh board creation process, not editing.
    this.isEditingBoard.set(false);
    // WHY WE DO THIS: Wipes any lingering form values left over from previous actions.
    this.boardForm.reset();

    // WHY WE DO THIS: Clears columns from prior loads.
    while (this.boardColumns.length) {
      this.boardColumns.removeAt(0); // Removes column element at position 0 until array is empty.
    }

    // WHY WE DO THIS: Seed 2 default inputs to provide a pleasant starting experience for users.
    this.addBoardColumnControl('Todo');
    this.addBoardColumnControl('Doing');

    // WHY WE DO THIS: Triggers CSS/HTML overlay visibility.
    this.isBoardModalOpen.set(true);
  }

  openEditBoardModal() {
    // WHY WE DO THIS: Grabs active board data from our global state service.
    const board = this.boardService.selectedBoard();
    // WHY WE DO THIS: Prevents errors if no boards exist.
    if (!board) return;

    // WHY WE DO THIS: Sets editing flag so form submits updates instead of creation.
    this.isEditingBoard.set(true);

    // WHY WE DO THIS: Patches current board name directly into the name input.
    this.boardForm.patchValue({ name: board.name });

    // WHY WE DO THIS: Flushes any previous columns to prepare for the current board's columns.
    while (this.boardColumns.length) {
      this.boardColumns.removeAt(0); // Removes controls until FormArray is empty.
    }

    // WHY WE DO THIS: Re-adds and populates fields for every column in the current board structure.
    board.columns.forEach((col) => {
      this.addBoardColumnControl(col.name); // Adds input prefilled with column name.
    });

    // WHY WE DO THIS: Opens board dialog.
    this.isBoardModalOpen.set(true);
  }

  // WHY IT'S HERE: Appends a fresh text input element to the columns FormArray list.
  addBoardColumnControl(value = '') {
    // WHY WE DO THIS: Dynamic push of a new FormGroup FormControl with default value and Validators.
    // WHAT HAPPENS WITHOUT IT: Users wouldn't be able to add custom columns.
    this.boardColumns.push(this.fb.control(value, Validators.required));
  }

  // WHY IT'S HERE: Deletes a specific column input element from the dynamic form fields.
  removeBoardColumnControl(index: number) {
    // WHY WE DO THIS: Deletes the control at the given index.
    // WHAT HAPPENS WITHOUT IT: Users cannot delete custom columns on the fly.
    this.boardColumns.removeAt(index);
  }

  // WHY IT'S HERE: Processes form submissions when user clicks "Save" inside the board modal.
  onBoardFormSubmit() {
    // WHY WE DO THIS: Validates form criteria. If fields are blank, blocks execution.
    if (this.boardForm.invalid) {
      // WHY WE DO THIS: Forces all controls to be marked as "touched" so validation errors render red in HTML.
      // REACT EQUIVALENT: trigger() in React Hook Form.
      this.boardForm.markAllAsTouched();
      return;
    }

    // WHY WE DO THIS: Destructures board name and columns list from the form values.
    const { name, columns } = this.boardForm.value;

    // WHY WE DO THIS: Cleans columns by discarding empty strings.
    const cleanColumns = columns.filter((colName: string) => colName.trim() !== '');

    // WHY WE DO THIS: Branching logic to decide between state updates or additions.
    if (this.isEditingBoard()) {
      // WHY WE DO THIS: Dispatches update event to service.
      this.boardService.updateBoard(name, cleanColumns);
    } else {
      // WHY WE DO THIS: Dispatches create event to service.
      this.boardService.createBoard(name, cleanColumns);
    }

    // WHY WE DO THIS: Hides dialog.
    this.isBoardModalOpen.set(false);
  }

  openDeleteBoardConfirmation() {
    this.isDeleteBoardModalOpen.set(true); // Triggers confirmation dialogue.
  }

  // REACT EQUIVALENT: handleConfirmDelete();
  onDeleteBoardConfirm() {
    this.boardService.deleteBoard(); // Triggers service state deletion.
    this.isDeleteBoardModalOpen.set(false); // Closes confirmation overlay.
  }

  // --- TASK HANDLING METHODS ---

  openAddTaskModal() {
    // WHY WE DO THIS: Fetches selected board.
    const board = this.boardService.selectedBoard();
    // WHY WE DO THIS: Blocks tasks if no boards or columns exist.
    if (!board || board.columns.length === 0) return;

    // WHY WE DO THIS: Sets editing flag to false (we are adding a new task, not editing).
    this.isEditingTask.set(false);

    // WHY WE DO THIS: Wipes any old data.
    this.taskForm.reset();

    // WHY WE DO THIS: Flushes previous subtasks inputs.
    while (this.taskSubtasks.length) {
      this.taskSubtasks.removeAt(0);
    }

    // WHY WE DO THIS: Seeds 2 blank subtask inputs.
    this.addTaskSubtaskControl();
    this.addTaskSubtaskControl();

    // WHY WE DO THIS: Prefills the dropdown selection to the very first column of the board.
    this.taskForm.patchValue({ status: board.columns[0].name });

    // WHY WE DO THIS: Displays modal.
    this.isAddTaskModalOpen.set(true);
  }

  openEditTaskModal() {
    // WHY WE DO THIS: Grabs clicked active task.
    const task = this.activeTask();
    // WHY WE DO THIS: Exit if task is missing.
    if (!task) return;

    // WHY WE DO THIS: Marks editing task flag as true.
    this.isEditingTask.set(true);
    // WHY WE DO THIS: Closes details view modal so it doesn't overlap the editor.
    this.isTaskDetailsModalOpen.set(false);

    // WHY WE DO THIS: Prefills inputs with existing task data.
    this.taskForm.patchValue({
      title: task.title,
      description: task.description || '',
      status: task.status,
    });

    // WHY WE DO THIS: Flushes subtask fields.
    while (this.taskSubtasks.length) {
      this.taskSubtasks.removeAt(0);
    }

    // WHY WE DO THIS: Populates subtask controls with existing subtask labels.
    if (task.subtasks) {
      task.subtasks.forEach((sub) => {
        this.addTaskSubtaskControl(sub.title);
      });
    }

    // WHY WE DO THIS: Opens modal.
    this.isAddTaskModalOpen.set(true);
  }

  addTaskSubtaskControl(value = '') {
    // WHY WE DO THIS: Appends control input dynamically to FormArray.
    this.taskSubtasks.push(this.fb.control(value, Validators.required));
  }
  removeTaskSubtaskControl(index: number) {
    // WHY WE DO THIS: Removes control at selected index.
    this.taskSubtasks.removeAt(index);
  }

  onTaskFormSubmit() {
    // WHY WE DO THIS: Re-validates required task titles and values.
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    // WHY WE DO THIS: Destructures input values.
    const { title, description, subtasks, status } = this.taskForm.value;

    // WHY WE DO THIS: Converts dynamic raw subtask text inputs back into objects.
    const cleanSubtasks = subtasks
      .filter((subTitle: string) => subTitle.trim() !== '')
      .map((subTitle: string) => {
        const oldTask = this.activeTask();
        // WHY WE DO THIS: Looks up old subtask. If it existed and was checked, keeps it checked.
        const existingSub = oldTask?.subtasks?.find((s) => s.title === subTitle);
        return {
          title: subTitle,
          isCompleted: existingSub ? existingSub.isCompleted : false,
        };
      });

    // WHY WE DO THIS: Constructs fresh task entity.
    const newTask: Task = {
      title,
      description: description || '',
      status,
      subtasks: cleanSubtasks,
    };

    // WHY WE DO THIS: Branch updates vs inserts.
    if (this.isEditingTask()) {
      const oldTask = this.activeTask();
      if (oldTask) {
        // WHY WE DO THIS: Calls service to update selected task.
        this.boardService.updateTask(oldTask.title, this.activeTaskColumnName(), newTask);
      }
    } else {
      // WHY WE DO THIS: Calls service to insert new task card.
      this.boardService.addTask(newTask);
    }

    // WHY WE DO THIS: Closes form modal.
    this.isAddTaskModalOpen.set(false);
  }

  // WHY IT'S HERE: Fired when clicking a task card on the Kanban board.
  onOpenTaskDetails(event: { task: Task; columnName: string }) {
    // WHY WE DO THIS: Saves task reference and column location.
    this.activeTask.set(event.task);
    this.activeTaskColumnName.set(event.columnName);
    // WHY WE DO THIS: Displays detail view dialog.
    this.isTaskDetailsModalOpen.set(true);
  }

  // WHY IT'S HERE: Triggered when toggling a subtask checkbox inside details modal.
  onSubtaskToggle(index: number) {
    const task = this.activeTask();
    if (!task) return;

    // WHY WE DO THIS: Signals global service to toggle checkbox state in database.
    this.boardService.toggleSubtask(task.title, this.activeTaskColumnName(), index);

    // WHY WE DO THIS: Local modal state sync. We search the active board database for
    // the freshly modified task and re-set `activeTask` signal to trigger a DOM redraw inside the modal.
    const board = this.boardService.selectedBoard();
    const currentColumn = board?.columns.find(
      (col) => col.name.toLowerCase() === this.activeTaskColumnName().toLowerCase(),
    );
    const updatedTask = currentColumn?.tasks.find((t) => t.title === task.title);
    if (updatedTask) {
      this.activeTask.set({ ...updatedTask });
    }
  }

  // WHY IT'S HERE: Changes task column status from details modal select menu.
  onTaskStatusChange(event: Event) {
    // WHY WE DO THIS: Strong cast to HTMLSelectElement to retrieve target option.
    const targetStatus = (event.target as HTMLSelectElement).value;
    const task = this.activeTask();
    if (!task || !targetStatus) return;

    // WHY WE DO THIS: Invokes service to re-position task between board columns.
    this.boardService.moveTask(task.title, this.activeTaskColumnName(), targetStatus);

    // WHY WE DO THIS: Updates current column context reference.
    this.activeTaskColumnName.set(targetStatus);

    // WHY WE DO THIS: Refetches newly moved task from the new column and updates signal context to refresh modal.
    const board = this.boardService.selectedBoard();
    const newColumn = board?.columns.find(
      (col) => col.name.toLowerCase() === targetStatus.toLowerCase(),
    );
    const updatedTask = newColumn?.tasks.find((t) => t.title === task.title);
    if (updatedTask) {
      this.activeTask.set({ ...updatedTask });
    }
  }

  openDeleteTaskConfirmation() {
    this.isTaskDetailsModalOpen.set(false); // Closes details modal.
    this.isDeleteTaskModalOpen.set(true); // Opens red warning confirmation.
  }
  onDeleteTaskConfirm() {
    const task = this.activeTask();
    if (task) {
      // WHY WE DO THIS: Deletes the task via service state.
      this.boardService.deleteTask(task.title, this.activeTaskColumnName());
    }
    // WHY WE DO THIS: Closes deletion modal.
    this.isDeleteTaskModalOpen.set(false);
  }

  // --- HELPER STATEMENTS ---

  // WHY IT'S HERE: Used in template to display fraction strings like "2 of 5 subtasks".
  getCompletedSubtasksCount(task: Task): number {
    if (!task.subtasks) return 0;
    return task.subtasks.filter((s) => s.isCompleted).length;
  }
}
