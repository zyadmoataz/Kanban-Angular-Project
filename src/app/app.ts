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
  protected readonly boardService = inject(BoardService); 
  protected readonly themeService = inject(ThemeService); 
  private readonly fb = inject(FormBuilder); 

  
  sidebarHidden = signal<boolean>(false); // Tracks if desktop sidebar is hidden.
  mobileSidebarOpen = signal<boolean>(false); // Tracks if mobile drawer menu is slide open.

  isAddTaskModalOpen = signal<boolean>(false); // Toggles Add Task popup.
  isBoardModalOpen = signal<boolean>(false); // Toggles Add/Edit Board popup.
  isDeleteBoardModalOpen = signal<boolean>(false); // Toggles Delete Board confirmation.
  isTaskDetailsModalOpen = signal<boolean>(false); // Toggles Task Details details popup.
  isDeleteTaskModalOpen = signal<boolean>(false); // Toggles Delete Task confirmation.

  activeTask = signal<Task | null>(null); // Reference to active task.
  activeTaskColumnName = signal<string>(''); // Reference to the column name where active task resides.

  isEditingBoard = signal<boolean>(false);
  isEditingTask = signal<boolean>(false);

  boardForm!: FormGroup; // Declares the board Form group structure.
  taskForm!: FormGroup; // Declares the task Form group structure.

  constructor() {
    this.initForms(); // Calls helper to set up form structural controls.
  }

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

  get boardColumns(): FormArray {
    return this.boardForm.get('columns') as FormArray; 
  }

  get taskSubtasks(): FormArray {
    return this.taskForm.get('subtasks') as FormArray; // Returns subtasks list as a strongly typed FormArray.
  }

  openAddBoardModal() {
    this.isEditingBoard.set(false);
    this.boardForm.reset();

    while (this.boardColumns.length) {
      this.boardColumns.removeAt(0); // Removes column element at position 0 until array is empty.
    }

    this.addBoardColumnControl('Todo');
    this.addBoardColumnControl('Doing');

    this.isBoardModalOpen.set(true);
  }

  openEditBoardModal() {
    const board = this.boardService.selectedBoard();
    if (!board) return;

    this.isEditingBoard.set(true);

    this.boardForm.patchValue({ name: board.name });

    while (this.boardColumns.length) {
      this.boardColumns.removeAt(0); // Removes controls until FormArray is empty.
    }

    board.columns.forEach((col) => {
      this.addBoardColumnControl(col.name); // Adds input prefilled with column name.
    });

    this.isBoardModalOpen.set(true);
  }

  addBoardColumnControl(value = '') {
    this.boardColumns.push(this.fb.control(value, Validators.required));
  }

  removeBoardColumnControl(index: number) {
    this.boardColumns.removeAt(index);
  }

  onBoardFormSubmit() {
    if (this.boardForm.invalid) {
      this.boardForm.markAllAsTouched();
      return;
    }

    const { name, columns } = this.boardForm.value;

    const cleanColumns = columns.filter((colName: string) => colName.trim() !== '');

    if (this.isEditingBoard()) {
      this.boardService.updateBoard(name, cleanColumns);
    } else {
      this.boardService.createBoard(name, cleanColumns);
    }

    this.isBoardModalOpen.set(false);
  }

  openDeleteBoardConfirmation() {
    this.isDeleteBoardModalOpen.set(true); // Triggers confirmation dialogue.
  }

  onDeleteBoardConfirm() {
    this.boardService.deleteBoard(); // Triggers service state deletion.
    this.isDeleteBoardModalOpen.set(false); // Closes confirmation overlay.
  }

  openAddTaskModal() {
    const board = this.boardService.selectedBoard();
    if (!board || board.columns.length === 0) return;

    this.isEditingTask.set(false);

    this.taskForm.reset();

    while (this.taskSubtasks.length) {
      this.taskSubtasks.removeAt(0);
    }

    this.addTaskSubtaskControl();
    this.addTaskSubtaskControl();

    this.taskForm.patchValue({ status: board.columns[0].name });

    this.isAddTaskModalOpen.set(true);
  }

  openEditTaskModal() {
    const task = this.activeTask();
    if (!task) return;

    this.isEditingTask.set(true);
    this.isTaskDetailsModalOpen.set(false);

    this.taskForm.patchValue({
      title: task.title,
      description: task.description || '',
      status: task.status,
    });

    while (this.taskSubtasks.length) {
      this.taskSubtasks.removeAt(0);
    }

    if (task.subtasks) {
      task.subtasks.forEach((sub) => {
        this.addTaskSubtaskControl(sub.title);
      });
    }

    this.isAddTaskModalOpen.set(true);
  }

  addTaskSubtaskControl(value = '') {
    this.taskSubtasks.push(this.fb.control(value, Validators.required));
  }
  removeTaskSubtaskControl(index: number) {
    this.taskSubtasks.removeAt(index);
  }

  onTaskFormSubmit() {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const { title, description, subtasks, status } = this.taskForm.value;

    const cleanSubtasks = subtasks
      .filter((subTitle: string) => subTitle.trim() !== '')
      .map((subTitle: string) => {
        const oldTask = this.activeTask();
        const existingSub = oldTask?.subtasks?.find((s) => s.title === subTitle);
        return {
          title: subTitle,
          isCompleted: existingSub ? existingSub.isCompleted : false,
        };
      });

    const newTask: Task = {
      title,
      description: description || '',
      status,
      subtasks: cleanSubtasks,
    };

    if (this.isEditingTask()) {
      const oldTask = this.activeTask();
      if (oldTask) {
        this.boardService.updateTask(oldTask.title, this.activeTaskColumnName(), newTask);
      }
    } else {
      this.boardService.addTask(newTask);
    }

    this.isAddTaskModalOpen.set(false);
  }

  onOpenTaskDetails(event: { task: Task; columnName: string }) {
    this.activeTask.set(event.task);
    this.activeTaskColumnName.set(event.columnName);
    this.isTaskDetailsModalOpen.set(true);
  }

  onSubtaskToggle(index: number) {
    const task = this.activeTask();
    if (!task) return;

    this.boardService.toggleSubtask(task.title, this.activeTaskColumnName(), index);

    const board = this.boardService.selectedBoard();
    const currentColumn = board?.columns.find(
      (col) => col.name.toLowerCase() === this.activeTaskColumnName().toLowerCase(),
    );
    const updatedTask = currentColumn?.tasks.find((t) => t.title === task.title);
    if (updatedTask) {
      this.activeTask.set({ ...updatedTask });
    }
  }

  onTaskStatusChange(event: Event) {
    const targetStatus = (event.target as HTMLSelectElement).value;
    const task = this.activeTask();
    if (!task || !targetStatus) return;

    this.boardService.moveTask(task.title, this.activeTaskColumnName(), targetStatus);

    this.activeTaskColumnName.set(targetStatus);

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
      this.boardService.deleteTask(task.title, this.activeTaskColumnName());
    }
    this.isDeleteTaskModalOpen.set(false);
  }

  getCompletedSubtasksCount(task: Task): number {
    if (!task.subtasks) return 0;
    return task.subtasks.filter((s) => s.isCompleted).length;
  }
}
