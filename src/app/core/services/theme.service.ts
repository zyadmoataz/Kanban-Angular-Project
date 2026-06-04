import { Injectable, signal, effect } from '@angular/core';

// WHAT HAPPENS WITHOUT IT: The app will remain locked in single styles, preventing users from toggling dark themes.
// ALTERNATIVE: Handling DOM modifications directly inside individual HTML click events.
@Injectable({
  providedIn: 'root' 
})
export class ThemeService {
  // A private constant key used to lock localStorage key strings.
  private readonly THEME_KEY = 'kanban-theme';
  
  isDarkMode = signal<boolean>(false);

  //Safely determines initial theme settings from local storage records or OS preference matchers.
  constructor() {
    const savedTheme = localStorage.getItem(this.THEME_KEY);
    // Standard browser API to check if operating system setting prefers dark themes.
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    // Evaluates saved records, falls back to operating system prefers.
    const isDark = savedTheme ? savedTheme === 'dark' : prefersDark;
    
    this.isDarkMode.set(isDark);


    // WHAT HAPPENS WITHOUT IT: Internal state variables will update, but physical screen layout styling will never switch.
    effect(() => {
      // WHY WE DO THIS: Reads current signal value.
      const dark = this.isDarkMode();
      if (dark) {
        // Appends Tailwind 'dark' class selector to document HTML node.
        document.documentElement.classList.add('dark');
        // Saves setting.
        localStorage.setItem(this.THEME_KEY, 'dark');
      } else {
        // Discards Tailwind selector class.
        document.documentElement.classList.remove('dark');
        localStorage.setItem(this.THEME_KEY, 'light');
      }
    });
  }

  // Toggles active boolean state.
  toggleTheme() {
    this.isDarkMode.update(dark => !dark);
  }
}
