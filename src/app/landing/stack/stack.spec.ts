import { TestBed } from '@angular/core/testing';
import { Stack } from './stack';

describe('Stack', () => {
  let compiled: HTMLElement;

  beforeEach(async () => {
    const fixture = TestBed.createComponent(Stack);
    await fixture.whenStable();
    compiled = fixture.nativeElement as HTMLElement;
  });

  it('should be the #stack section', () => {
    expect(compiled.querySelector('section#stack')).not.toBeNull();
  });

  it('should put the title and the list on a panel', () => {
    const panel = compiled.querySelector('section#stack > .panel');
    expect(panel).not.toBeNull();
    expect(panel!.querySelector('#stack-title')).not.toBeNull();
    expect(panel!.querySelectorAll('li').length).toBe(16);
  });

  it('should list the technologies in groups: back end, front end and tools', () => {
    const names = Array.from(compiled.querySelectorAll('li')).map((li) => li.textContent?.trim());
    expect(names).toEqual([
      'C#',
      '.NET',
      'SQL Server',
      'Angular',
      'TypeScript',
      'JavaScript',
      'HTML',
      'CSS',
      'PrimeNG',
      'Bootstrap',
      'Azure',
      'Azure DevOps',
      'Docker',
      'Firebase',
      'Git',
      'GitHub',
    ]);
  });

  it('should split the list into three rows by group', () => {
    const rows = Array.from(compiled.querySelectorAll('ul')).map((ul) =>
      Array.from(ul.querySelectorAll('li')).map((li) => li.textContent?.trim()),
    );
    expect(rows.map((row) => [row[0], row.at(-1)])).toEqual([
      ['C#', 'SQL Server'],
      ['Angular', 'Bootstrap'],
      ['Azure', 'GitHub'],
    ]);
  });

  it('should show the logos at 36 px', () => {
    for (const img of Array.from(compiled.querySelectorAll('img'))) {
      expect(img.getAttribute('width')).toBe('36');
      expect(img.getAttribute('height')).toBe('36');
    }
  });

  it('should show a decorative logo for each technology', () => {
    const items = Array.from(compiled.querySelectorAll('li'));
    for (const item of items) {
      const img = item.querySelector('img');
      expect(img?.getAttribute('src')).toMatch(/^icons\/.+\.svg$/);
      expect(img?.getAttribute('alt')).toBe('');
    }
  });
});
