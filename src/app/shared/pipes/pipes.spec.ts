import { describe, expect, it } from 'vitest';
import { SubtaskSummaryPipe } from './subtask-summary.pipe';
import { TruncatePipe } from './truncate.pipe';
import { Task } from '../../core/models/board.model';

describe('SubtaskSummaryPipe', () => {
  const pipe = new SubtaskSummaryPipe();

  it('counts the completed subtasks', () => {
    const task: Task = {
      title: 'Task',
      description: '',
      status: 'Todo',
      subtasks: [
        { title: 'a', isCompleted: true },
        { title: 'b', isCompleted: false },
        { title: 'c', isCompleted: true },
      ],
    };

    expect(pipe.transform(task)).toBe('2 of 3 subtasks');
  });

  it('handles a task with no subtasks', () => {
    expect(pipe.transform({ title: 'Task', description: '', status: 'Todo', subtasks: [] }))
      .toBe('0 of 0 subtasks');
  });

  it('handles a missing task', () => {
    expect(pipe.transform(null)).toBe('0 of 0 subtasks');
    expect(pipe.transform(undefined)).toBe('0 of 0 subtasks');
  });
});

describe('TruncatePipe', () => {
  const pipe = new TruncatePipe();

  it('leaves a short string untouched', () => {
    expect(pipe.transform('short text', 20)).toBe('short text');
  });

  it('cuts a long string and appends the trail', () => {
    expect(pipe.transform('abcdefghij', 4)).toBe('abcd...');
  });

  it('uses a custom trail', () => {
    expect(pipe.transform('abcdefghij', 4, '…')).toBe('abcd…');
  });

  it('returns an empty string for null, undefined and empty input', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
    expect(pipe.transform('')).toBe('');
  });
});
