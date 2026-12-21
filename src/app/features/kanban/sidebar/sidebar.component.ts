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
 
  protected readonly boardService = inject(BoardService);
  protected readonly themeService = inject(ThemeService);

  sidebarHidden = input<boolean>(false);
  
  toggleSidebar = output<void>(); // Collapses/expands sidebar container.
  openCreateBoardModal = output<void>(); // Launches new board editor overlay.

  selectBoard(index: number) {
    this.boardService.selectBoard(index);
  }

  onCreateBoardClick() {
    this.openCreateBoardModal.emit();
  }

  onHideSidebarClick() {
    this.toggleSidebar.emit();
  }
}
