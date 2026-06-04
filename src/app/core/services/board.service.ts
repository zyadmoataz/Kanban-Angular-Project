import { Injectable, signal, effect, computed } from '@angular/core';
import { Board, Column, Task, Subtask } from '../models/board.model';


// WHAT HAPPENS WITHOUT IT: Components would have to pass data through props 5 levels deep, leading to massive prop-drilling bugs.

@Injectable({
  providedIn: 'root' // Tells Angular to construct exactly ONE shared master copy of this service for the entire app.
})
export class BoardService {
  // A private constant key parameter used to lock localStorage keys.
  private readonly BOARDS_KEY = 'kanban-boards';

  // REACT EQUIVALENT: const [boards, setBoards] = useState<Board[]>([]);
  // WHAT HAPPENS WITHOUT IT: Changing board databases won't trigger any visual UI updates.
  boards = signal<Board[]>([]);

  // WHY IT'S HERE: Keeps track of which board position index the user is actively viewing.
  selectedBoardIndex = signal<number>(0);

  // Caches the result to prevent lag.
  selectedBoard = computed(() => {
    const list = this.boards();
    const idx = this.selectedBoardIndex();
    // Safely checks lengths and indexes, returning active Board or null.
    return list.length > 0 && idx >= 0 && idx < list.length ? list[idx] : null;
  });

  // REACT EQUIVALENT: const boardNames = useMemo(() => boards.map(b => b.name), [boards]);
  // WHY IT'S HERE: Extracts list of board name strings to render in the sidebar links.
  boardNames = computed(() => this.boards().map(b => b.name));

  // WHY IT'S HERE: Boots up initial data checks and auto-save hooks when service class is born in memory.
  constructor() {
    // WHY WE DO THIS: Loads board seed data from storage or data.json files.
    this.loadInitialData();

    // WHY IT'S HERE: Automatically watches `boards` signal and saves copies to localStorage on changes.
    // WHAT HAPPENS WITHOUT IT: Wiping pages or refreshing browsers immediately discards user changes.
    // effect() ensures sync.
    effect(() => {
      const data = this.boards();
      // If data list contains items, stringifies and dumps inside browser memory.
      if (data.length > 0) {
        localStorage.setItem(this.BOARDS_KEY, JSON.stringify(data));
      }
    });
  }

  // Checks localStorage, falls back to raw data.json seeds if fresh visitors.
  private async loadInitialData() {
    // Pulls existing saved data. for new data
    const saved = localStorage.getItem(this.BOARDS_KEY);
    if (saved) {
      try {
        // Converts string block back to JavaScript array.
        const parsed = JSON.parse(saved); //parsed is an object with 'name' and 'columns' inside.
        // Checks if the array is not empty.
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.boards.set(parsed);
          return; 
        }
      } catch (e) {
        console.error('Failed to parse saved boards', e);
      }
    }

    // Triggers static data.json fetch if no local storage records exist.
    try {
      const res = await fetch('/data.json');
      if (res.ok) {
        const data = await res.json();
        if (data && data.boards) {
          this.boards.set(data.boards);
        }
      }
    } catch (e) {
      console.error('Failed to fetch seed data', e);
    }
  }

  //Switches active board index reference.
  selectBoard(index: number) {
    // Checks if the index is within the bounds of the boards array.
    if (index >= 0 && index < this.boards().length) {
      // Overwrites signal store values.
      this.selectedBoardIndex.set(index);
    }
  }

  // NEVER mutate array elements directly 
  // (e.g. `prev.push(x)`), as this prevents change detectors from registering updates.
  createBoard(name: string, columnNames: string[]) {
    //  Constructs Board interface model entity.
    const newBoard: Board = {
      name,
      columns: columnNames.map(colName => ({ name: colName, tasks: [] }))
    };
    //  Appends using spread syntax immutability rule.
    this.boards.update(prev => [...prev, newBoard]); 
    //  Selects the newly appended board index.
    this.selectedBoardIndex.set(this.boards().length - 1);
  }

  // Updates selected board title and adjusts columns dynamic list.
  updateBoard(name: string, columnNames: string[]) {
    const activeIdx = this.selectedBoardIndex();
    this.boards.update(prev => {
      // Returns a brand new array via map operations.
      return prev.map((board, idx) => {
        // Skips deselected boards, returning them unchanged.
        if (idx !== activeIdx) return board;

        // Computes updated column layouts.
        const updatedColumns: Column[] = columnNames.map((colName, cIdx) => {
          const existingCol = board.columns[cIdx];
          if (existingCol) {
            // Preserves existing column tasks but aligns internal task status variables to match the new column names.
            const updatedTasks = existingCol.tasks.map(t => ({ ...t, status: colName }));
            return { name: colName, tasks: updatedTasks };
          } else {
            // Returns new column with blank task lists.
            return { name: colName, tasks: [] };
          }
        });

        // Merges updates into board.
        return { ...board, name, columns: updatedColumns };
      });
    });
  }

  //  Deletes the active board and realigns index selections safely.
  deleteBoard() {
    const activeIdx = this.selectedBoardIndex();
    //  Filters out target active index board.
    this.boards.update(prev => prev.filter((_, idx) => idx !== activeIdx));
    
    //  Adjusts select index position bounds safely.
    const newLength = this.boards().length;
    if (newLength === 0) {
      this.selectedBoardIndex.set(0);
    } else if (activeIdx >= newLength) {
      this.selectedBoardIndex.set(newLength - 1);
    }
  }

  // Inserts task card into designated column.
  addTask(task: Task) {
    const activeIdx = this.selectedBoardIndex();
    this.boards.update(prev => {
      return prev.map((board, idx) => {
        if (idx !== activeIdx) return board;

        return {
          ...board,
          // Maps over column list, appending task item only to column that matches task status.
          columns: board.columns.map(col => {
            if (col.name.toLowerCase() === task.status.toLowerCase()) {
              // Appends task using spread array immutability.
              return { ...col, tasks: [...col.tasks, task] };
            }
            return col;
          })
        };
      });
    });
  }

  // Edits task items and relocates cards between column lists if status changed.
  updateTask(oldTitle: string, oldStatus: string, updatedTask: Task) {
    const activeIdx = this.selectedBoardIndex();
    this.boards.update(prev => {
      return prev.map((board, idx) => {
        if (idx !== activeIdx) return board;

        // SCENARIO 1: Columns remained identical, only task values (title/desc) updated.
        if (oldStatus.toLowerCase() === updatedTask.status.toLowerCase()) {
          return {
            ...board,
            columns: board.columns.map(col => {
              if (col.name.toLowerCase() === oldStatus.toLowerCase()) {
                return {
                  ...col,
                  // WHY WE DO THIS: Replaces target old task node with updatedTask object node.
                  tasks: col.tasks.map(t => t.title === oldTitle ? updatedTask : t)
                };
              }
              return col;
            })
          };
        }

        // SCENARIO 2: Status (column) modified. We must remove task from old column, and push it inside target column.
        let taskToRemove: Task | null = null;
        // WHY WE DO THIS: Discards task node from starting column array.
        const updatedColumns = board.columns.map(col => {
          if (col.name.toLowerCase() === oldStatus.toLowerCase()) {
            taskToRemove = col.tasks.find(t => t.title === oldTitle) || null;
            return { ...col, tasks: col.tasks.filter(t => t.title !== oldTitle) };
          }
          return col;
        });

        // WHY WE DO THIS: Appends task node into destination column array.
        const finalColumns = updatedColumns.map(col => {
          if (col.name.toLowerCase() === updatedTask.status.toLowerCase()) {
            const currentTasks = col.tasks || [];
            return { ...col, tasks: [...currentTasks, updatedTask] };
          }
          return col;
        });

        return { ...board, columns: finalColumns };
      });
    });
  }

  // Discards target task item from state.
  deleteTask(title: string, status: string) {
    const activeIdx = this.selectedBoardIndex();
    this.boards.update(prev => {
      return prev.map((board, idx) => {
        if (idx !== activeIdx) return board;

        return {
          ...board,
          columns: board.columns.map(col => {
            if (col.name.toLowerCase() === status.toLowerCase()) {
              // Filters out card by matching titles.
              return { ...col, tasks: col.tasks.filter(t => t.title !== title) };
            }
            return col;
          })
        };
      });
    });
  }

  // Flips true/false checked state on subtask list.
  toggleSubtask(taskTitle: string, status: string, subtaskIndex: number) {
    const activeIdx = this.selectedBoardIndex();
    this.boards.update(prev => {
      return prev.map((board, idx) => {
        if (idx !== activeIdx) return board;

        return {
          ...board,
          columns: board.columns.map(col => {
            if (col.name.toLowerCase() === status.toLowerCase()) {
              return {
                ...col,
                tasks: col.tasks.map(task => {
                  if (task.title === taskTitle) {
                    //  Maps over subtasks array, flipping target checkbox boolean.
                    const updatedSubtasks = task.subtasks.map((sub, sIdx) => {
                      if (sIdx === subtaskIndex) {
                        return { ...sub, isCompleted: !sub.isCompleted };
                      }
                      return sub;
                    });
                    return { ...task, subtasks: updatedSubtasks };
                  }
                  return task;
                })
              };
            }
            return col;
          })
        };
      });
    });
  }

  // WHY IT'S HERE: Re-orders cards globally or moves cards between columns via drag events.
  moveTask(taskTitle: string, currentStatus: string, targetStatus: string, targetIndex?: number) {
    const activeIdx = this.selectedBoardIndex();
    this.boards.update(prev => {
      return prev.map((board, idx) => {
        if (idx !== activeIdx) return board;

        let movingTask: Task | null = null;
        // WHY WE DO THIS: Discards task from starting column array.
        const colsAfterRemoval = board.columns.map(col => {
          if (col.name.toLowerCase() === currentStatus.toLowerCase()) {
            movingTask = col.tasks.find(t => t.title === taskTitle) || null;
            return { ...col, tasks: col.tasks.filter(t => t.title !== taskTitle) };
          }
          return col;
        });

        if (!movingTask) return board;
        // WHY WE DO THIS: Updates task status property.
        const updatedTask = { ...(movingTask as Task), status: targetStatus };

        // WHY WE DO THIS: Injects task card into designated index position or appends to end.
        return {
          ...board,
          columns: colsAfterRemoval.map(col => {
            if (col.name.toLowerCase() === targetStatus.toLowerCase()) {
              const tasks = [...col.tasks];
              if (targetIndex !== undefined && targetIndex >= 0 && targetIndex <= tasks.length) {
                // WHY WE DO THIS: Injects task card at selected index position via array splice.
                tasks.splice(targetIndex, 0, updatedTask);
              } else {
                // WHY WE DO THIS: Appends to end of columns tasks array if no specific index provided.
                tasks.push(updatedTask);
              }
              return { ...col, tasks };
            }
            return col;
          })
        };
      });
    });
  }
}
