import { Pipe, PipeTransform } from '@angular/core';

// --- TRUNCATE PIPE ---
// REACT EQUIVALENT: A helper utility function truncateText(text, limit) used in JSX templates.
// WHY IT'S HERE: Pipes encapsulate text and data manipulation layout transformations,
// making them reusable across any component without repeating substrings or conditionals.
// WHAT HAPPENS WITHOUT IT: We would have to manually call `.substring()` inside templates or component files.
@Pipe({
  name: 'truncate', // Selector name used in templates (e.g. {{ text | truncate:80 }})
  standalone: true
})
export class TruncatePipe implements PipeTransform {
  // Truncates string values to a specified limit, appending a trail suffix if text exceeds the length.
  transform(value: string | null | undefined, limit: number = 80, trail: string = '...'): string {
    if (!value) return '';
    if (value.length <= limit) return value;
    return value.substring(0, limit) + trail;
  }
}
