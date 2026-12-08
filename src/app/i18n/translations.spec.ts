import { TRANSLATIONS } from './translations';

describe('Translations', () => {
  it.each([
    ['en', 'C#, .NET, Angular and SQL Server.'],
    ['es', 'C#, .NET, Angular y SQL Server.'],
    ['pt-BR', 'C#, .NET, Angular e SQL Server.'],
  ] as const)('should name the technologies of the stack in the %s bio', (lang, technologies) => {
    expect(TRANSLATIONS[lang].about.bio).toContain(technologies);
  });
});
