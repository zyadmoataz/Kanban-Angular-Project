import { Component, inject, output } from '@angular/core';
import { BoardService } from '../../../core/services/board.service';
import { Task } from '../../../core/models/board.model';
import { DragHighlightDirective } from '../../../shared/directives/drag-highlight.directive';
import { SubtaskSummaryPipe } from '../../../shared/pipes/subtask-summary.pipe';

@Component({
  selector: 'app-board',
  standalone: true, 
  imports: [DragHighlightDirective, SubtaskSummaryPipe], 
  templateUrl: './board.component.html', 
  styleUrls: []
})
export class BoardComponent {
  protected readonly boardService = inject(BoardService);

  openTaskDetails = output<{ task: Task; columnName: string }>(); // Event for clicking a task card.
  editBoard = output<void>(); // Event for triggering board editor on empty layouts.

 
  getCompletedSubtasksCount(task: Task): number {
    if (!task.subtasks) return 0;
    return task.subtasks.filter(s => s.isCompleted).length;
  }

  getColumnDotColor(index: number): string {
    const colors = [
      'bg-[#49C4E5]', // Sky blue color.
      'bg-[#8471F2]', // Purple indicator.
      'bg-[#67E2AE]', // Mint green color.
      'bg-[#F28771]', // Warm coral color.
      'bg-[#F2D771]', // Gold yellow.
    ];
    return colors[index % colors.length];
  }

  onDragStart(event: DragEvent, task: Task, fromColumn: string, fromIndex: number) {
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', JSON.stringify({ 
        title: task.title, 
        fromColumn,
        fromIndex
      }));
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault(); 
  }

  onDrop(event: DragEvent, targetColumn: string, targetIndex?: number) {
    event.preventDefault();
    event.stopPropagation();
    
    if (event.dataTransfer) {
      const rawData = event.dataTransfer.getData('text/plain');
      if (rawData) {
        try {
          const { title, fromColumn, fromIndex } = JSON.parse(rawData);
          if (fromColumn && targetColumn) {
            this.boardService.moveTask(title, fromColumn, targetColumn, targetIndex);
          }
        } catch (e) {
          console.error('Failed to parse drag data', e);
        }
      }
    }
  }

  onTaskClick(task: Task, columnName: string) {
    this.openTaskDetails.emit({ task, columnName });
  }

  onEditBoardClick() {
    this.editBoard.emit();
  }
}
