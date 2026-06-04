import { Directive, ElementRef, inject } from '@angular/core';

// --- DRAG HIGHLIGHT DIRECTIVE ---
// REACT EQUIVALENT: A custom hook or inline event handlers managing hover/drag state class toggling on a element Ref.
// WHY IT'S HERE: Directives encapsulate DOM-specific behaviors and styling modifications.
// This allows us to separate DOM hover highlights from the main component logic, making it reusable.
// WHAT HAPPENS WITHOUT IT: Column elements won't display any border/background changes when a task is hovered over them, reducing feedback.
@Directive({
  selector: '[appDragHighlight]', // Custom attribute selector used in HTML (e.g., <div appDragHighlight>)
  standalone: true, // Modern Standalone directive structure
  host: {
    // Declarative host event bindings instead of legacy @HostListener
    '(dragenter)': 'onDragEnter($event)',
    '(dragover)': 'onDragOver($event)',
    '(dragleave)': 'onDragLeave($event)',
    '(drop)': 'onDrop($event)'
  }
})
export class DragHighlightDirective {
  // inject() is the modern Angular Dependency Injection lookup for getting the ElementRef of the host HTML node.
  private readonly el = inject(ElementRef);

  // Triggered when a draggable element first enters the boundary of the column dropzone.
  onDragEnter(event: DragEvent) {
    event.preventDefault();
    // Dynamically append visual highlight classes to the host element.
    this.el.nativeElement.classList.add('bg-main-purple/5', 'border-2', 'border-dashed', 'border-main-purple');
  }

  // Triggered continuously while dragging over the column. Necessary to allow dropping.
  onDragOver(event: DragEvent) {
    event.preventDefault();
  }

  // Triggered when dragging moves out of the column boundaries.
  onDragLeave(event: DragEvent) {
    // Remove the visual highlight classes.
    this.el.nativeElement.classList.remove('bg-main-purple/5', 'border-2', 'border-dashed', 'border-main-purple');
  }

  // Triggered when dropping the task into the column.
  onDrop(event: DragEvent) {
    // Reset styling back to normal.
    this.el.nativeElement.classList.remove('bg-main-purple/5', 'border-2', 'border-dashed', 'border-main-purple');
  }
}
