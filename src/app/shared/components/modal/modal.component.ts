import { Component, HostListener, output } from '@angular/core';

// --- REUSABLE MODAL COMPONENT DETAILED MASTERCLASS ---
// REACT EQUIVALENT: A reusable overlay component like Modal.jsx that renders a background backdrop and wraps child elements {children}.
// WHY IT'S HERE: Serves as the central styling sheet container backdrop wrapper that overlays forms and dialog structures.
// WHAT HAPPENS WITHOUT IT: Dynamic elements (like form builders or delete warning notices) would render scattered inline inside the HTML viewport.
// ALTERNATIVE: Re-coding overlay backdrops and backdrop-blur styling containers 5 separate times inside individual files.
@Component({
  selector: 'app-modal', // Custom HTML tag <app-modal>.
  standalone: true, // Local independent compilation enabled.
  imports: [], // Uses no other external submodules.
  // Inline HTML template.
  template: `
    <!-- The semi-transparent black background (backdrop) -->
    <div 
      class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity duration-300"
      (click)="onBackdropClick($event)"
      role="dialog"
      aria-modal="true"
    >
      <!-- The actual white Modal Container box -->
      <div 
        class="w-full max-w-md transform rounded-lg bg-white dark:bg-dark-grey p-6 shadow-xl transition-all duration-300 border border-lines-light dark:border-lines-dark max-h-[90vh] overflow-y-auto"
        (click)="$event.stopPropagation()" 
      >
        <!-- 
          WHAT IS <ng-content>?
          REACT EQUIVALENT: {children} in React props!
          WHY IT'S HERE: This is called Content Projection. It takes all HTML structures placed between 
          the parent's <app-modal> ... </app-modal> selector tags and injects them right here.
          WHAT HAPPENS WITHOUT IT: Modals will render empty grey overlays with absolutely no inner forms.
          ALTERNATIVE: Passing massive inline HTML string parameters to variables (terrible and unmaintainable).
        -->
        <ng-content></ng-content>
      </div>
    </div>
  `
})
export class ModalComponent {
  // --- BUBBLING EMITTERS ---
  // REACT EQUIVALENT: props.onClose()
  // WHY IT'S HERE: output emitter signal to broadcast request to hide active modal back up to parent managers.
  // WHAT HAPPENS WITHOUT IT: Parent cannot toggle visibility signals, freezing dialogs permanently open.
  // ALTERNATIVE: Legacy @Output() close = new EventEmitter<void>(). Modern output() signal is cleaner.
  close = output<void>();

  // REACT EQUIVALENT: const handleBackdropClick = () => props.onClose()
  // WHY IT'S HERE: Triggered if user clicks the transparent black background.
  // WHAT HAPPENS WITHOUT IT: Users will be forced to manually search for close buttons inside inputs to exit forms.
  onBackdropClick(event: MouseEvent) {
    // WHY WE DO THIS: Bubbles close request upward.
    this.close.emit();
  }

  // --- KEYBOARD ACCESSIBILITY (A11Y) ---
  // REACT EQUIVALENT: useEffect(() => { document.addEventListener('keydown', handleEsc); return () => ... }, [])
  // WHY IT'S HERE: Automatically hooks window key events and executes escapes.
  // WHAT HAPPENS WITHOUT IT: Users cannot hit the "Escape" keyboard key to quickly dismiss dynamic dialogs.
  // PROS: High usability compliance. CONS: Global window listener intercepts key events.
  @HostListener('document:keydown.escape')
  onEscapeKey() {
    // WHY WE DO THIS: Fires exit call upward.
    this.close.emit();
  }
}
