import { Injectable, signal, effect, computed } from '@angular/core';
import { Board, Column, Task, Subtask } from '../models/board.model';

@Injectable({
  providedIn: 'root'
})
export class BoardService {
  private readonly BOARDS_KEY = 'kanban-boards';

  boards = signal<Board[]>([]);

  selectedBoardIndex = signal<number>(0);

  selectedBoard = computed(() => {
    const list = this.boards();
    const idx = this.selectedBoardIndex();
    return list.length > 0 && idx >= 0 && idx < list.length ? list[idx] : null;
  });

  boardNames = computed(() => this.boards().map(b => b.name));

  constructor() {
    this.loadInitialData();

    effect(() => {
      const data = this.boards();
      if (data.length > 0) {
        localStorage.setItem(this.BOARDS_KEY, JSON.stringify(data));
      }
    });
  }

  private async loadInitialData() {
    const saved = localStorage.getItem(this.BOARDS_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved); //parsed is an object with 'name' and 'columns' inside.
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.boards.set(parsed);
          return; 
        }
      } catch (e) {
        console.error('Failed to parse saved boards', e);
      }
    }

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

  selectBoard(index: number) {
    if (index >= 0 && index < this.boards().length) {
      this.selectedBoardIndex.set(index);
    }
  }

  createBoard(name: string, columnNames: string[]) {
    const newBoard: Board = {
      name,
      columns: columnNames.map(colName => ({ name: colName, tasks: [] }))
    };
    this.boards.update(prev => [...prev, newBoard]); 
    this.selectedBoardIndex.set(this.boards().length - 1);
  }

  updateBoard(name: string, columnNames: string[]) {
    const activeIdx = this.selectedBoardIndex();
    this.boards.update(prev => {
      return prev.map((board, idx) => {
        if (idx !== activeIdx) return board;

        const updatedColumns: Column[] = columnNames.map((colName, cIdx) => {
          const existingCol = board.columns[cIdx];
          if (existingCol) {
            const updatedTasks = existingCol.tasks.map(t => ({ ...t, status: colName }));
            return { name: colName, tasks: updatedTasks };
          } else {
            return { name: colName, tasks: [] };
          }
        });

        return { ...board, name, columns: updatedColumns };
      });
    });
  }

  deleteBoard() {
    const activeIdx = this.selectedBoardIndex();
    this.boards.update(prev => prev.filter((_, idx) => idx !== activeIdx));
    
    const newLength = this.boards().length;
    if (newLength === 0) {
      this.selectedBoardIndex.set(0);
    } else if (activeIdx >= newLength) {
      this.selectedBoardIndex.set(newLength - 1);
    }
  }

  addTask(task: Task) {
    const activeIdx = this.selectedBoardIndex();
    this.boards.update(prev => {
      return prev.map((board, idx) => {
        if (idx !== activeIdx) return board;

        return {
          ...board,
          columns: board.columns.map(col => {
            if (col.name.toLowerCase() === task.status.toLowerCase()) {
              return { ...col, tasks: [...col.tasks, task] };
            }
            return col;
          })
        };
      });
    });
  }

  updateTask(oldTitle: string, oldStatus: string, updatedTask: Task) {
    const activeIdx = this.selectedBoardIndex();
    this.boards.update(prev => {
      return prev.map((board, idx) => {
        if (idx !== activeIdx) return board;

        if (oldStatus.toLowerCase() === updatedTask.status.toLowerCase()) {
          return {
            ...board,
            columns: board.columns.map(col => {
              if (col.name.toLowerCase() === oldStatus.toLowerCase()) {
                return {
                  ...col,
                  tasks: col.tasks.map(t => t.title === oldTitle ? updatedTask : t)
                };
              }
              return col;
            })
          };
        }

        let taskToRemove: Task | null = null;
        const updatedColumns = board.columns.map(col => {
          if (col.name.toLowerCase() === oldStatus.toLowerCase()) {
            taskToRemove = col.tasks.find(t => t.title === oldTitle) || null;
            return { ...col, tasks: col.tasks.filter(t => t.title !== oldTitle) };
          }
          return col;
        });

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

  deleteTask(title: string, status: string) {
    const activeIdx = this.selectedBoardIndex();
    this.boards.update(prev => {
      return prev.map((board, idx) => {
        if (idx !== activeIdx) return board;

        return {
          ...board,
          columns: board.columns.map(col => {
            if (col.name.toLowerCase() === status.toLowerCase()) {
              return { ...col, tasks: col.tasks.filter(t => t.title !== title) };
            }
            return col;
          })
        };
      });
    });
  }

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

  moveTask(taskTitle: string, currentStatus: string, targetStatus: string, targetIndex?: number) {
    const activeIdx = this.selectedBoardIndex();
    this.boards.update(prev => {
      return prev.map((board, idx) => {
        if (idx !== activeIdx) return board;

        let movingTask: Task | null = null;
        const colsAfterRemoval = board.columns.map(col => {
          if (col.name.toLowerCase() === currentStatus.toLowerCase()) {
            movingTask = col.tasks.find(t => t.title === taskTitle) || null;
            return { ...col, tasks: col.tasks.filter(t => t.title !== taskTitle) };
          }
          return col;
        });

        if (!movingTask) return board;
        const updatedTask = { ...(movingTask as Task), status: targetStatus };

        return {
          ...board,
          columns: colsAfterRemoval.map(col => {
            if (col.name.toLowerCase() === targetStatus.toLowerCase()) {
              const tasks = [...col.tasks];
              if (targetIndex !== undefined && targetIndex >= 0 && targetIndex <= tasks.length) {
                tasks.splice(targetIndex, 0, updatedTask);
              } else {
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
