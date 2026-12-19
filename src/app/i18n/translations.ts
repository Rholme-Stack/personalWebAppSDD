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
    /** Three paragraphs separated by a blank line. */
    bio: string;
    /** Over the personal links (012). */
    socialTitle: string;
    photoAlt: string;
    socialLabel: (label: string) => string;
  };
  stack: { title: string };
  /** Instagram gallery (feature 009). The captions come from Instagram and are never translated. */
  photos: {
    title: string;
    comingSoon: string;
    /** Accessible name of the strip. */
    regionLabel: string;
    /** Read by screen readers before each post. */
    postLabel: (position: number, total: number) => string;
    seeMore: string;
    seeLess: string;
    previous: string;
    next: string;
    /** Accessible name of the button over each photo: the action, then the description. */
    enlarge: (description: string) => string;
    close: string;
    /** When Instagram gives no description of the photo. */
    defaultAlt: string;
  };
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
    bio: "I'm a full-stack developer. I work with C#, .NET, Angular and SQL Server. I'm curious by nature, and I love learning new technologies and putting them into practice.\n\nWhen I'm not coding, sport is my other passion: I love going out for a run and discovering new routes on my bike.\n\nI also love to travel. I've been lucky to get to know very different places and cultures around the world, and every trip has taught me another way of looking at things.",
    socialTitle: 'Find me on',
    photoAlt: 'Photo of Rodrigo Holme',
    socialLabel: (label) => `Rodrigo Holme on ${label} (opens in a new tab)`,
  },
  stack: { title: 'Stack' },
  photos: {
    title: 'Photos',
    comingSoon: 'Coming soon',
    regionLabel: 'Instagram photos',
    postLabel: (position, total) => `Post ${position} of ${total}`,
    seeMore: 'See more',
    seeLess: 'See less',
    previous: 'Previous photo',
    next: 'Next photo',
    enlarge: (description) => `Enlarge photo: ${description}`,
    close: 'Close',
    defaultAlt: 'Photo of Rodrigo on Instagram',
  },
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
    bio: 'Soy desarrollador full stack. Trabajo con C#, .NET, Angular y SQL Server. Soy curioso por naturaleza y me gusta aprender tecnologías nuevas y ponerlas en práctica.\n\nCuando no estoy programando, el deporte es mi otra pasión: me encanta salir a correr y descubrir rutas nuevas en bici.\n\nTambién me encanta viajar. He tenido la suerte de conocer lugares y culturas muy distintas por el mundo, y cada viaje me ha enseñado otra manera de ver las cosas.',
    socialTitle: 'Encuéntrame en',
    photoAlt: 'Foto de Rodrigo Holme',
    socialLabel: (label) => `Rodrigo Holme en ${label} (se abre en una pestaña nueva)`,
  },
  stack: { title: 'Stack' },
  photos: {
    title: 'Fotos',
    comingSoon: 'Próximamente',
    regionLabel: 'Fotos de Instagram',
    postLabel: (position, total) => `Publicación ${position} de ${total}`,
    seeMore: 'Ver más',
    seeLess: 'Ver menos',
    previous: 'Foto anterior',
    next: 'Foto siguiente',
    enlarge: (description) => `Ampliar foto: ${description}`,
    close: 'Cerrar',
    defaultAlt: 'Foto de Rodrigo en Instagram',
  },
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
    bio: 'Sou desenvolvedor full stack. Trabalho com C#, .NET, Angular e SQL Server. Sou curioso por natureza e gosto de aprender novas tecnologias e colocá-las em prática.\n\nQuando não estou programando, o esporte é a minha outra paixão: adoro sair para correr e descobrir novos caminhos de bicicleta.\n\nTambém adoro viajar. Tive a sorte de conhecer lugares e culturas muito diferentes pelo mundo, e cada viagem me ensinou um novo jeito de ver as coisas.',
    socialTitle: 'Me encontre em',
    photoAlt: 'Foto de Rodrigo Holme',
    socialLabel: (label) => `Rodrigo Holme no ${label} (abre em uma nova aba)`,
  },
  stack: { title: 'Stack' },
  photos: {
    title: 'Fotos',
    comingSoon: 'Em breve',
    regionLabel: 'Fotos do Instagram',
    postLabel: (position, total) => `Publicação ${position} de ${total}`,
    seeMore: 'Ver mais',
    seeLess: 'Ver menos',
    previous: 'Foto anterior',
    next: 'Próxima foto',
    enlarge: (description) => `Ampliar foto: ${description}`,
    close: 'Fechar',
    defaultAlt: 'Foto do Rodrigo no Instagram',
  },
  privacyNote:
    'Este site registra visitas de forma anônima: apenas a data, o país e a cidade, obtidos a partir do IP por um serviço externo. O IP não é armazenado e não são usados cookies de rastreamento.',
};

export const TRANSLATIONS: Record<Lang, Translations> = { en, es, 'pt-BR': ptBR };
