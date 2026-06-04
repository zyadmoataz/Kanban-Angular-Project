// WHAT HAPPENS WITHOUT IT: TypeScript will treat everything as `any`, disabling autocompletion, compile-time safety, and raising risk of runtime undefined typos (e.g. spelling `isCompleted` as `iscomplete`).

export interface Subtask {
  title: string;
  isCompleted: boolean;
}

export interface Task {
  title: string;
  description: string;
  // Identifies the active column/stage for this task (e.g. "Todo", "Doing").
  // WHAT HAPPENS WITHOUT IT: The task wouldn't know which column it belongs to when dragging/dropping.
  status: string;
  subtasks: Subtask[];
}

export interface Column {
  name: string;
  tasks: Task[];
}

export interface Board {
  name: string;
  columns: Column[];
}
