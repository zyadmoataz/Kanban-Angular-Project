import { Component, signal, HostListener, ElementRef, inject, input, output } from '@angular/core';

@Component({
  selector: 'app-dropdown', // Selector tag <app-dropdown>.
  standalone: true, // Independent module compiler imports.
  imports: [], // Uses no other external submodules in its inline markup.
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
  private elementRef = inject(ElementRef);

  triggerClass = input<string>('');
  editText = input<string>('Edit Board');
  deleteText = input<string>('Delete Board');

  edit = output<void>();
  delete = output<void>();

  isOpen = signal<boolean>(false);

  toggleMenu(event: Event) {
    event.stopPropagation();
    this.isOpen.update(open => !open);
  }

  onEdit(event: Event) {
    event.stopPropagation();
    this.edit.emit();
    this.isOpen.set(false);
  }

  onDelete(event: Event) {
    event.stopPropagation();
    this.delete.emit();
    this.isOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  clickout(event: MouseEvent) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen.set(false);
    }
  }
}
