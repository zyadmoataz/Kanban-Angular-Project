import { Component, inject, output, input } from '@angular/core';
import { BoardService } from '../../../core/services/board.service';
import { ThemeService } from '../../../core/services/theme.service';


@Component({
  selector: 'app-sidebar', 
  standalone: true, 
  imports: [], 
  templateUrl: './sidebar.component.html', 
  styleUrls: []
})
export class SidebarComponent {
 
  // WHY IT'S HERE: Grants access to selected boards database and theme styling signals.
  // WHAT HAPPENS WITHOUT IT: Clicking switch tabs or toggles will fail to invoke database triggers.
  protected readonly boardService = inject(BoardService);
  protected readonly themeService = inject(ThemeService);


  // WHY IT'S HERE: Read-only signal receiving collapsed states from the parent `App` component.
  // WHAT HAPPENS WITHOUT IT: Child cannot coordinate transition style expansions or contractions with the parent.
  sidebarHidden = input<boolean>(false);
  
  // WHY IT'S HERE: modern `output()` triggers to broadcast events back up to parent components.
  // WHAT HAPPENS WITHOUT IT: Root component won't receive hide/add triggers to toggle global variables.
  toggleSidebar = output<void>(); // Collapses/expands sidebar container.
  openCreateBoardModal = output<void>(); // Launches new board editor overlay.

  // WHY IT'S HERE: Switches active board focus index.
  selectBoard(index: number) {
    // WHY WE DO THIS: Invokes service state selector index trigger.
    this.boardService.selectBoard(index);
  }

  // WHY IT'S HERE: Dispatches create triggers upwards.
  onCreateBoardClick() {
    // WHY WE DO THIS: Emits empty signal upward to launch modal.
    this.openCreateBoardModal.emit();
  }

  // WHY IT'S HERE: Collapses container sidebar.
  onHideSidebarClick() {
    // WHY WE DO THIS: Emits toggle request upward.
    this.toggleSidebar.emit();
  }
}
