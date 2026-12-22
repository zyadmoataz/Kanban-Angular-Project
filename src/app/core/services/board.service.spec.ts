import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BoardService } from './board.service';
import { Task } from '../models/board.model';

// The board service is the whole state machine of the app: which board is
// selected, and how tasks move between columns. These tests drive it directly,
// with no DOM and no network.

const task = (title: string, status: string): Task => ({
  title,
  description: `${title} description`,
  status,
  subtasks: [{ title: 'first step', isCompleted: false }],
});

describe('BoardService', () => {
  let service: BoardService;

  beforeEach(() => {
    localStorage.clear();
    // loadInitialData() fetches /data.json; there is no server in a unit test.
    vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
    TestBed.configureTestingModule({});
    service = TestBed.inject(BoardService);
  });

  it('starts empty and creates a board with its columns', () => {
    expect(service.boards()).toEqual([]);

    service.createBoard('Platform', ['Todo', 'Doing', 'Done']);

    expect(service.boards().length).toBe(1);
    expect(service.boards()[0].name).toBe('Platform');
    expect(service.boards()[0].columns.map(c => c.name)).toEqual(['Todo', 'Doing', 'Done']);
  });

  it('selects the board it just created', () => {
    service.createBoard('First', ['Todo']);
    service.createBoard('Second', ['Todo']);

    expect(service.selectedBoard()?.name).toBe('Second');
    expect(service.selectedBoardIndex()).toBe(1);
  });

  it('ignores a selection outside the board list', () => {
    service.createBoard('Only', ['Todo']);

    service.selectBoard(5);

    expect(service.selectedBoardIndex()).toBe(0);
  });

  it('adds a task to the column that matches its status', () => {
    service.createBoard('Platform', ['Todo', 'Done']);
    service.addTask(task('Ship the board', 'Done'));

    const columns = service.selectedBoard()!.columns;
    expect(columns[0].tasks).toEqual([]);
    expect(columns[1].tasks.map(t => t.title)).toEqual(['Ship the board']);
  });

  it('matches the column name case-insensitively', () => {
    service.createBoard('Platform', ['Todo', 'Done']);
    service.addTask(task('Case insensitive', 'done'));

    expect(service.selectedBoard()!.columns[1].tasks.length).toBe(1);
  });

  it('moves a task when its status changes', () => {
    service.createBoard('Platform', ['Todo', 'Done']);
    service.addTask(task('Move me', 'Todo'));

    service.updateTask('Move me', 'Todo', task('Move me', 'Done'));

    const columns = service.selectedBoard()!.columns;
    expect(columns[0].tasks).toEqual([]);
    expect(columns[1].tasks.map(t => t.title)).toEqual(['Move me']);
    expect(columns[1].tasks[0].status).toBe('Done');
  });

  it('keeps a task in place when only its text changes', () => {
    service.createBoard('Platform', ['Todo']);
    service.addTask(task('Old title', 'Todo'));

    service.updateTask('Old title', 'Todo', { ...task('Old title', 'Todo'), description: 'edited' });

    const tasks = service.selectedBoard()!.columns[0].tasks;
    expect(tasks.length).toBe(1);
    expect(tasks[0].description).toBe('edited');
  });

  it('deletes a task from its column only', () => {
    service.createBoard('Platform', ['Todo', 'Done']);
    service.addTask(task('Keep me', 'Todo'));
    service.addTask(task('Delete me', 'Todo'));

    service.deleteTask('Delete me', 'Todo');

    expect(service.selectedBoard()!.columns[0].tasks.map(t => t.title)).toEqual(['Keep me']);
  });

  it('toggles a single subtask', () => {
    service.createBoard('Platform', ['Todo']);
    service.addTask({
      ...task('With subtasks', 'Todo'),
      subtasks: [
        { title: 'one', isCompleted: false },
        { title: 'two', isCompleted: false },
      ],
    });

    service.toggleSubtask('With subtasks', 'Todo', 1);

    const subtasks = service.selectedBoard()!.columns[0].tasks[0].subtasks;
    expect(subtasks[0].isCompleted).toBe(false);
    expect(subtasks[1].isCompleted).toBe(true);
  });

  it('moves a task between columns and rewrites its status', () => {
    service.createBoard('Platform', ['Todo', 'Doing']);
    service.addTask(task('Drag me', 'Todo'));

    service.moveTask('Drag me', 'Todo', 'Doing');

    const columns = service.selectedBoard()!.columns;
    expect(columns[0].tasks).toEqual([]);
    expect(columns[1].tasks.map(t => t.title)).toEqual(['Drag me']);
    expect(columns[1].tasks[0].status).toBe('Doing');
  });

  it('renames columns and rewrites the status of their tasks', () => {
    service.createBoard('Platform', ['Todo', 'Done']);
    service.addTask(task('Follow the column', 'Done'));

    service.updateBoard('Platform v2', ['Todo', 'Shipped']);

    const board = service.selectedBoard()!;
    expect(board.name).toBe('Platform v2');
    expect(board.columns[1].tasks[0].status).toBe('Shipped');
  });

  it('keeps the selection valid after deleting a board', () => {
    service.createBoard('One', ['Todo']);
    service.createBoard('Two', ['Todo']);
    service.selectBoard(1);

    service.deleteBoard();

    expect(service.boards().map(b => b.name)).toEqual(['One']);
    expect(service.selectedBoardIndex()).toBe(0);
  });

  it('writes boards to localStorage', () => {
    service.createBoard('Persisted', ['Todo']);

    const saved = localStorage.getItem('kanban-boards');
    expect(saved).toBeTruthy();
    expect(JSON.parse(saved!)[0].name).toBe('Persisted');
  });
});
