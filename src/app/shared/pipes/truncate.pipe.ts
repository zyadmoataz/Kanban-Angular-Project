import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncate', // Selector name used in templates (e.g. {{ text | truncate:80 }})
  standalone: true
})
export class TruncatePipe implements PipeTransform {
  transform(value: string | null | undefined, limit: number = 80, trail: string = '...'): string {
    if (!value) return '';
    if (value.length <= limit) return value;
    return value.substring(0, limit) + trail;
  }
}
