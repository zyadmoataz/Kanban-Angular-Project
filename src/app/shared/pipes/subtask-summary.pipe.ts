import { Pipe, PipeTransform } from '@angular/core';
import { Task } from '../../core/models/board.model';

// --- SUBTASK SUMMARY PIPE ---
// REACT EQUIVALENT: A helper utility function formatSubtasks(task) called inside JSX.
// WHY IT'S HERE: Pipes separate data formatting concerns from HTML templates and component classes.
// Using a "pure" pipe also yields higher performance because Angular caches computed outcomes,
// only re-calculating if the input task reference changes.
// WHAT HAPPENS WITHOUT IT: We would have to keep template calculation helper methods inside multiple component TS files.
@Pipe({
  name: 'subtaskSummary', // Selector name used in templates (e.g. {{ task | subtaskSummary }})
  standalone: true, // Modern standalone declaration
  pure: true // Ensures Angular only re-evaluates when input references change
})
export class SubtaskSummaryPipe implements PipeTransform {
  transform(task: Task | null | undefined): string {
    if (!task || !task.subtasks || task.subtasks.length === 0) {
      return '0 of 0 subtasks';
    }
    const completed = task.subtasks.filter(s => s.isCompleted).length;
    const total = task.subtasks.length;
    return `${completed} of ${total} subtasks`;
  }
}
