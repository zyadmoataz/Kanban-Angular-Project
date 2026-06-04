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
 
  // WHY IT'S HERE: Connects navigation bar directly to global Board DB state.
  // WHAT HAPPENS WITHOUT IT: The header title cannot render selected board names.
  protected readonly boardService = inject(BoardService);

  
  // WHY IT'S HERE: Read-only signal props receiving sidebar configurations from parent layout managers.
  // WHAT HAPPENS WITHOUT IT: Header cannot align its visual offsets with hidden or collapsed sidebars.
  sidebarHidden = input<boolean>(false);
  mobileSidebarOpen = input<boolean>(false);
  
  // WHY IT'S HERE: output events that pass clicks upward to trigger app modals.
  // WHAT HAPPENS WITHOUT IT: Dialog windows cannot launch when clicking buttons in navigation headers.
  openAddTaskModal = output<void>(); // Launch task builder modal event.
  editBoard = output<void>(); // Launch board settings event.
  deleteBoard = output<void>(); // Launch board delete overlay event.
  toggleMobileSidebar = output<void>(); // Mobile only: toggles drawer sidebar menu visibility.


  // WHY IT'S HERE: Automatically grey out the "+ Add Task" button if no columns exist.
  // WHAT HAPPENS WITHOUT IT: Users might try adding tasks to empty boards, triggering form validator crashes.
  isAddTaskDisabled = computed(() => {
    // WHY WE DO THIS: Safely fetches selected board from state.
    const board = this.boardService.selectedBoard();
    // WHY WE DO THIS: True if no boards exist OR board contains absolutely 0 columns.
    return !board || board.columns.length === 0;
  });

  // --- EVENT HANDLERS ---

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
