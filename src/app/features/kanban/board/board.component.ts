import { Component, inject, output } from '@angular/core';
import { BoardService } from '../../../core/services/board.service';
import { Task } from '../../../core/models/board.model';
import { DragHighlightDirective } from '../../../shared/directives/drag-highlight.directive';
import { SubtaskSummaryPipe } from '../../../shared/pipes/subtask-summary.pipe';

// WHAT HAPPENS WITHOUT IT: No tasks or columns would appear on the main website viewport.

@Component({
  selector: 'app-board',
  standalone: true, 
  imports: [DragHighlightDirective, SubtaskSummaryPipe], 
  templateUrl: './board.component.html', 
  styleUrls: []
})
export class BoardComponent {
  // WHY IT'S HERE: Injects the Board Service to access boards list and execute moves.
  protected readonly boardService = inject(BoardService);

  // WHY IT'S HERE: Modern `output()` signal declared to pass details clicks up to the parent component (`app.ts`).
  // WHAT HAPPENS WITHOUT IT: Parent component shell won't know which card was clicked to open details view.
  openTaskDetails = output<{ task: Task; columnName: string }>(); // Event for clicking a task card.
  editBoard = output<void>(); // Event for triggering board editor on empty layouts.

 
  // WHY IT'S HERE: Calculates checked subtask fractions (e.g. 1 of 3 subtasks).
  getCompletedSubtasksCount(task: Task): number {
    // Safe verification of the subtasks array before filter operations.
    if (!task.subtasks) return 0;
    // Counts checked items.
    return task.subtasks.filter(s => s.isCompleted).length;
  }

  // WHY IT'S HERE: Gives header columns a beautiful circular color indicator.
  // WHAT HAPPENS WITHOUT IT: Column header dots will look plain or identical.
  getColumnDotColor(index: number): string {
    const colors = [
      'bg-[#49C4E5]', // Sky blue color.
      'bg-[#8471F2]', // Purple indicator.
      'bg-[#67E2AE]', // Mint green color.
      'bg-[#F28771]', // Warm coral color.
      'bg-[#F2D771]', // Gold yellow.
    ];
    // WHY WE DO THIS: Modulo operator ensures safe wrapping of indexes when board contains >5 columns.
    return colors[index % colors.length];
  }

  // --- DRAG AND DROP HANDLERS (NATIVE HTML5) ---
  // WHY IT'S HERE: Triggered when mouse down and drag starts on a task card.
  // ALTERNATIVE: Bulky libraries like react-beautiful-dnd or Angular CDK drag. Native is lightweight and extremely fast.
  onDragStart(event: DragEvent, task: Task, fromColumn: string, fromIndex: number) {
    // WHY WE DO THIS: Ensures browser dataTransfer package is active.
    if (event.dataTransfer) {
      // WHY WE DO THIS: Restricts cursor visual effect to "move".
      event.dataTransfer.effectAllowed = 'move';
      // WHY WE DO THIS: Serializes and loads target metadata as text payload inside dataTransfer.
      event.dataTransfer.setData('text/plain', JSON.stringify({ 
        title: task.title, 
        fromColumn,
        fromIndex
      }));
    }
  }

  // WHY IT'S HERE: Triggered continuously as a card hovers over columns.
  // WHAT HAPPENS WITHOUT IT: Dropping cards will be rejected by the browser.
  onDragOver(event: DragEvent) {
    // WHY WE DO THIS: Standard browser drag over event overrides.
    event.preventDefault(); 
  }

  // WHY IT'S HERE: Triggered when mouse lets go of a card over a column dropzone or task card.
  // WHAT HAPPENS WITHOUT IT: Cards will snap back to original columns without updating state database.
  onDrop(event: DragEvent, targetColumn: string, targetIndex?: number) {
    // WHY WE DO THIS: Disables default browser reject behaviors.
    event.preventDefault();
    // WHY WE DO THIS: Stops event bubbling up to parent column container if dropping on a specific card.
    event.stopPropagation();
    
    // WHY WE DO THIS: Checks dataTransfer payload is available.
    if (event.dataTransfer) {
      // WHY WE DO THIS: Recovers text payload.
      const rawData = event.dataTransfer.getData('text/plain');
      if (rawData) {
        try {
          // WHY WE DO THIS: Deserializes active card title, starting column, and index.
          const { title, fromColumn, fromIndex } = JSON.parse(rawData);
          if (fromColumn && targetColumn) {
            // WHY WE DO THIS: Dispatches database update state operation with target index.
            this.boardService.moveTask(title, fromColumn, targetColumn, targetIndex);
          }
        } catch (e) {
          console.error('Failed to parse drag data', e);
        }
      }
    }
  }

  // Fired when clicking a task card.
  onTaskClick(task: Task, columnName: string) {
    // WHY WE DO THIS: Emits event packet upwards.
    this.openTaskDetails.emit({ task, columnName });
  }

  // Triggered from empty board prompt.
  onEditBoardClick() {
    // WHY WE DO THIS: Emits event upwards.
    this.editBoard.emit();
  }
}
