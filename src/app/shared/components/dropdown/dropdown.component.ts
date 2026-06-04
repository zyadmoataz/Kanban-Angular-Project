import { Component, signal, HostListener, ElementRef, inject, input, output } from '@angular/core';

// --- REUSABLE DROPDOWN COMPONENT DETAILED MASTERCLASS ---
// REACT EQUIVALENT: A reusable flyout menu component like `Dropdown.jsx` using React refs and window click listeners.
// WHY IT'S HERE: Renders the standard dynamic absolute overlay offering "Edit" and "Delete" option items.
// WHAT HAPPENS WITHOUT IT: User will not be able to edit or delete existing boards/tasks on mobile or desktop headers.
// ALTERNATIVE: Re-building custom absolute menus inside 3 separate feature folders, duplicating clickout and show/hide logic.
@Component({
  selector: 'app-dropdown', // Selector tag <app-dropdown>.
  standalone: true, // Independent module compiler imports.
  imports: [], // Uses no other external submodules in its inline markup.
  // We use an inline template here.
  template: `
    <div class="relative inline-block text-left">
      <!-- Dropdown Trigger Button (The 3 dots) -->
      <button 
        type="button" 
        (click)="toggleMenu($event)"
        class="flex items-center justify-center p-2 rounded-full hover:bg-light-grey dark:hover:bg-very-dark-grey transition-colors focus:outline-none"
        [class]="triggerClass()"
        aria-haspopup="true" 
        [attr.aria-expanded]="isOpen()"
      >
        <svg width="5" height="20" xmlns="http://www.w3.org/2000/svg">
          <g fill="#828FA3" fill-rule="evenodd" class="hover:fill-main-purple">
            <circle cx="2.308" cy="2.308" r="2.308"/>
            <circle cx="2.308" cy="10" r="2.308"/>
            <circle cx="2.308" cy="17.692" r="2.308"/>
          </g>
        </svg>
      </button>

      <!-- Dropdown Menu (Only renders if isOpen() is true) -->
      @if (isOpen()) {
        <div 
          class="absolute right-0 z-50 mt-2 w-48 rounded-lg shadow-lg border border-lines-light dark:border-lines-dark bg-white dark:bg-dark-grey focus:outline-none transition-all duration-150 transform origin-top-right py-2 px-1"
          role="menu"
          aria-orientation="vertical"
        >
          <!-- Edit Option -->
          <button
            (click)="onEdit($event)"
            class="w-full text-left px-4 py-2 text-sm text-medium-grey hover:bg-light-grey dark:hover:bg-very-dark-grey hover:text-main-purple dark:hover:text-main-purple-hover rounded-md transition-colors font-medium"
            role="menuitem"
          >
            {{ editText() }}
          </button>
          
          <!-- Delete Option -->
          <button
            (click)="onDelete($event)"
            class="w-full text-left px-4 py-2 text-sm text-red hover:bg-red/10 dark:hover:bg-red/20 hover:text-red rounded-md transition-colors font-medium"
            role="menuitem"
          >
            {{ deleteText() }}
          </button>
        </div>
      }
    </div>
  `
})
export class DropdownComponent {
  // --- DETECTING OUTSIDE DOM CLICKS ---
  // REACT EQUIVALENT: const ref = useRef(null);
  // WHY IT'S HERE: injects a reference to the physical DOM host element of this component.
  // WHAT HAPPENS WITHOUT IT: clickout detector won't know if a click occurred inside or outside this box.
  // PROS: Surgical DOM lookup. CONS: Direct reference to raw element nodes.
  private elementRef = inject(ElementRef);

  // --- PROPS INPUT SIGNALS ---
  // REACT EQUIVALENT: const triggerClass = props.triggerClass || '';
  // WHY IT'S HERE: read-only signal property controls passed from parents to customize trigger styling.
  // WHAT HAPPENS WITHOUT IT: Trigger classes will fall back to default styling arrays.
  // ALTERNATIVE: Passing standard `@Input() triggerClass = '';`. Signals are highly optimized.
  triggerClass = input<string>('');
  editText = input<string>('Edit Board');
  deleteText = input<string>('Delete Board');

  // --- BUBBLING EMITTERS ---
  // REACT EQUIVALENT: onClick={() => props.onEdit()}
  // WHY IT'S HERE: outputs to bubble actions upward to parent component listeners.
  // WHAT HAPPENS WITHOUT IT: parent layout wrappers won't know when to display editing dialogs.
  // ALTERNATIVE: Legacy `@Output() edit = new EventEmitter<void>()`. Modern output() is strictly typed.
  edit = output<void>();
  delete = output<void>();

  // --- COMPONENT LOCAL STATES ---
  // REACT EQUIVALENT: const [isOpen, setIsOpen] = useState(false);
  // WHY IT'S HERE: reactive signal variable controlling the popover visibility state.
  isOpen = signal<boolean>(false);

  // REACT EQUIVALENT: const handleToggle = (e) => { e.stopPropagation(); setIsOpen(!isOpen); }
  // WHY IT'S HERE: Executed when user clicks the 3 dots.
  toggleMenu(event: Event) {
    // WHY WE DO THIS: blocks click events from bubbling up to the document node.
    // WHAT HAPPENS WITHOUT IT: document clickout HostListener immediately runs and instantly closes menu on click.
    event.stopPropagation();
    // WHY WE DO THIS: Toggles open state true/false.
    this.isOpen.update(open => !open);
  }

  // REACT EQUIVALENT: const handleEditClick = (e) => { e.stopPropagation(); props.onEdit(); setIsOpen(false); }
  // WHY IT'S HERE: Executed when clicking "Edit".
  onEdit(event: Event) {
    // WHY WE DO THIS: Prevents click from bubbles.
    event.stopPropagation();
    // WHY WE DO THIS: Emits edit signal upward to parent modal.
    this.edit.emit();
    // WHY WE DO THIS: Closes dropdown layout locally.
    this.isOpen.set(false);
  }

  // REACT EQUIVALENT: const handleDeleteClick = (e) => { e.stopPropagation(); props.onDelete(); setIsOpen(false); }
  // WHY IT'S HERE: Executed when clicking "Delete".
  onDelete(event: Event) {
    // WHY WE DO THIS: Blocks bubbling.
    event.stopPropagation();
    // WHY WE DO THIS: Emits delete signal upward.
    this.delete.emit();
    // WHY WE DO THIS: Closes layout.
    this.isOpen.set(false);
  }

  // --- GLOBAL CLICKOUT EVENT LISTENER ---
  // REACT EQUIVALENT: useEffect(() => { document.addEventListener('click', handler); return () => ... }, [])
  // WHY IT'S HERE: Attaches a window click detector. If clicked outside dropdown, immediately hides it.
  // WHAT HAPPENS WITHOUT IT: Dropdowns will remain open indefinitely unless an option is clicked, looking unprofessional.
  // PROS: Clean declarative syntax. CONS: Listens to every single click on the web page.
  @HostListener('document:click', ['$event'])
  clickout(event: MouseEvent) {
    // WHY WE DO THIS: Checks if target clicked node does NOT lie inside our component container element.
    if (!this.elementRef.nativeElement.contains(event.target)) {
      // WHY WE DO THIS: Instantly hides absolute flyout overlay.
      this.isOpen.set(false);
    }
  }
}
