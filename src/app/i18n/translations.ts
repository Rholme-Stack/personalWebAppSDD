export type Lang = 'en' | 'es' | 'pt-BR';

/**
 * Languages offered in the selector. Labels are always written in their own language.
 * The code is what the closed selector shows: always two letters, so its width never changes.
 */
export const LANGS: readonly { value: Lang; label: string; code: string }[] = [
  { value: 'en', label: 'English', code: 'EN' },
  { value: 'es', label: 'Español', code: 'ES' },
  { value: 'pt-BR', label: 'Português (Brasil)', code: 'PT' },
];

export interface Translations {
  nav: {
    about: string;
    stack: string;
    photos: string;
    contact: string;
    /** Accessible name of the contact button: starts with the visible text (WCAG 2.5.3). */
    contactLabel: string;
    languageLabel: string;
    /** Accessible name of the menu button, open or closed: aria-expanded tells the state. */
    menu: string;
  };
  /** Typed in a loop on the hero. */
  heroRole: string;
  /** Label of the About Me card. */
  role: string;
  about: {
    title: string;
    bio: string;
    photoAlt: string;
    socialLabel: (label: string) => string;
  };
  stack: { title: string };
  photos: { title: string; comingSoon: string };
  /** At the end of the page: what is measured and how (HU-8). */
  privacyNote: string;
}

const en: Translations = {
  nav: {
    about: 'About Me',
    stack: 'Stack',
    photos: 'Photos',
    contact: 'Contact',
    contactLabel: 'Contact Rodrigo Holme on LinkedIn (opens in a new tab)',
    languageLabel: 'Language',
    menu: 'Menu',
  },
  heroRole: 'Full-stack developer',
  role: 'Developer',
  about: {
    title: 'About Me',
    bio: "I'm a developer working with .NET, Angular and SQL. When I'm not coding, you'll find me doing sport: running and cycling are my thing.",
    photoAlt: 'Photo of Rodrigo Holme',
    socialLabel: (label) => `Rodrigo Holme on ${label} (opens in a new tab)`,
  },
  stack: { title: 'Stack' },
  photos: { title: 'Photos', comingSoon: 'Coming soon' },
  privacyNote:
    'This site records visits anonymously: only the date, the country and the city, which an external service works out from the IP address. The IP address is not stored and no tracking cookies are used.',
};

const es: Translations = {
  nav: {
    about: 'Sobre mí',
    stack: 'Stack',
    photos: 'Fotos',
    contact: 'Contacto',
    contactLabel: 'Contacto: Rodrigo Holme en LinkedIn (se abre en una pestaña nueva)',
    languageLabel: 'Idioma',
    menu: 'Menú',
  },
  heroRole: 'Desarrollador full stack',
  role: 'Desarrollador',
  about: {
    title: 'Sobre mí',
    bio: 'Soy desarrollador y trabajo con .NET, Angular y SQL. Cuando no estoy programando, me encontrarás haciendo deporte: correr y montar en bici son lo mío.',
    photoAlt: 'Foto de Rodrigo Holme',
    socialLabel: (label) => `Rodrigo Holme en ${label} (se abre en una pestaña nueva)`,
  },
  stack: { title: 'Stack' },
  photos: { title: 'Fotos', comingSoon: 'Próximamente' },
  privacyNote:
    'Esta web registra visitas de forma anónima: solo la fecha, el país y la ciudad, que se obtienen de la IP con un servicio externo. La IP no se guarda y no se usan cookies de seguimiento.',
};

const ptBR: Translations = {
  nav: {
    about: 'Sobre mim',
    stack: 'Stack',
    photos: 'Fotos',
    contact: 'Contato',
    contactLabel: 'Contato: Rodrigo Holme no LinkedIn (abre em uma nova aba)',
    languageLabel: 'Idioma',
    menu: 'Menu',
  },
  heroRole: 'Programador full stack',
  role: 'Desenvolvedor',
  about: {
    title: 'Sobre mim',
    bio: 'Sou desenvolvedor e trabalho com .NET, Angular e SQL. Quando não estou programando, você vai me encontrar praticando esporte: corrida e ciclismo são a minha praia.',
    photoAlt: 'Foto de Rodrigo Holme',
    socialLabel: (label) => `Rodrigo Holme no ${label} (abre em uma nova aba)`,
  },
  stack: { title: 'Stack' },
  photos: { title: 'Fotos', comingSoon: 'Em breve' },
  privacyNote:
    'Este site registra visitas de forma anônima: apenas a data, o país e a cidade, obtidos a partir do IP por um serviço externo. O IP não é armazenado e não são usados cookies de rastreamento.',
};

export const TRANSLATIONS: Record<Lang, Translations> = { en, es, 'pt-BR': ptBR };
