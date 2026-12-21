import { Component, inject, output, input, computed } from '@angular/core';
import { BoardService } from '../../../core/services/board.service';
import { DropdownComponent } from '../../../shared/components/dropdown/dropdown.component';

@Component({
  selector: 'app-header', 
  standalone: true, 
  imports: [DropdownComponent], 
  templateUrl: './header.component.html', 
  styleUrls: []
})
export class HeaderComponent {
 
  protected readonly boardService = inject(BoardService);

  
  sidebarHidden = input<boolean>(false);
  mobileSidebarOpen = input<boolean>(false);
  
  openAddTaskModal = output<void>(); // Launch task builder modal event.
  editBoard = output<void>(); // Launch board settings event.
  deleteBoard = output<void>(); // Launch board delete overlay event.
  toggleMobileSidebar = output<void>(); // Mobile only: toggles drawer sidebar menu visibility.

  isAddTaskDisabled = computed(() => {
    const board = this.boardService.selectedBoard();
    return !board || board.columns.length === 0;
  });

  onAddTaskClick() {
    if (!this.isAddTaskDisabled()) {
      this.openAddTaskModal.emit(); 
    }
  }

  onEditBoard() {
    this.editBoard.emit();
  }

  onDeleteBoard() {
    this.deleteBoard.emit();
  }

  onMobileTitleClick() {
    this.toggleMobileSidebar.emit();
  }
}
