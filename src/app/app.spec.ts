import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';
import { BoardService } from './core/services/board.service';

// The shell renders whatever BoardService holds. There is no server in a unit
// test, so the seed fetch is stubbed out.
describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
    // ThemeService asks the OS for its colour preference; jsdom has no matchMedia.
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }));
    TestBed.configureTestingModule({ imports: [App] });
  });

  it('creates the app shell', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('starts with no boards and still renders', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    expect(TestBed.inject(BoardService).boards()).toEqual([]);
    expect((fixture.nativeElement.textContent ?? '').length).toBeGreaterThan(0);
  });
});
