import { Directive, ElementRef, inject } from '@angular/core';

@Directive({
  selector: '[appDragHighlight]', // Custom attribute selector used in HTML (e.g., <div appDragHighlight>)
  standalone: true, // Modern Standalone directive structure
  host: {
    '(dragenter)': 'onDragEnter($event)',
    '(dragover)': 'onDragOver($event)',
    '(dragleave)': 'onDragLeave($event)',
    '(drop)': 'onDrop($event)'
  }
})
export class DragHighlightDirective {
  private readonly el = inject(ElementRef);

  onDragEnter(event: DragEvent) {
    event.preventDefault();
    this.el.nativeElement.classList.add('bg-main-purple/5', 'border-2', 'border-dashed', 'border-main-purple');
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
  }

  onDragLeave(event: DragEvent) {
    this.el.nativeElement.classList.remove('bg-main-purple/5', 'border-2', 'border-dashed', 'border-main-purple');
  }

  onDrop(event: DragEvent) {
    this.el.nativeElement.classList.remove('bg-main-purple/5', 'border-2', 'border-dashed', 'border-main-purple');
  }
}
