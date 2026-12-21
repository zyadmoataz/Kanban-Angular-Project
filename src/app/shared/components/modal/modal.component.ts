import { Component, HostListener, output } from '@angular/core';

@Component({
  selector: 'app-modal', // Custom HTML tag <app-modal>.
  standalone: true, // Local independent compilation enabled.
  imports: [], // Uses no other external submodules.
  template: `
    <div 
      class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity duration-300"
      (click)="onBackdropClick($event)"
      role="dialog"
      aria-modal="true"
    >
      <div 
        class="w-full max-w-md transform rounded-lg bg-white dark:bg-dark-grey p-6 shadow-xl transition-all duration-300 border border-lines-light dark:border-lines-dark max-h-[90vh] overflow-y-auto"
        (click)="$event.stopPropagation()" 
      >
        <ng-content></ng-content>
      </div>
    </div>
  `
})
export class ModalComponent {
  close = output<void>();

  onBackdropClick(event: MouseEvent) {
    this.close.emit();
  }

  @HostListener('document:keydown.escape')
  onEscapeKey() {
    this.close.emit();
  }
}
