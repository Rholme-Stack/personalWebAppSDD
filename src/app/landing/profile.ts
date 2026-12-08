export interface SocialLink {
  network: 'linkedin' | 'github' | 'instagram';
  label: string;
  url: string;
  icon: string;
}

export interface StackItem {
  name: string;
  logo: string;
}

export interface Profile {
  name: string;
  photo: string;
  socialLinks: SocialLink[];
}

export const PROFILE: Profile = {
  name: 'Rodrigo Holme',
  photo: 'images/rodrigo.webp',
  socialLinks: [
    {
      network: 'linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/in/rodrigo-holme',
      icon: 'icons/linkedin.svg',
    },
    {
      network: 'github',
      label: 'GitHub',
      url: 'https://github.com/Rholme-Stack',
      icon: 'icons/github.svg',
    },
    {
      network: 'instagram',
      label: 'Instagram',
      url: 'https://www.instagram.com/holme9_/',
      icon: 'icons/instagram.svg',
    },
  ],
};

/** One row of the section for each group. */
export const STACK: StackItem[][] = [
  // Back end
  [
    { name: 'C#', logo: 'icons/csharp.svg' },
    { name: '.NET', logo: 'icons/dotnet.svg' },
    { name: 'SQL Server', logo: 'icons/sqlserver.svg' },
  ],
  // Front end
  [
    { name: 'Angular', logo: 'icons/angular.svg' },
    { name: 'TypeScript', logo: 'icons/typescript.svg' },
    { name: 'JavaScript', logo: 'icons/javascript.svg' },
    { name: 'HTML', logo: 'icons/html.svg' },
    { name: 'CSS', logo: 'icons/css.svg' },
    { name: 'PrimeNG', logo: 'icons/primeng.svg' },
    { name: 'Bootstrap', logo: 'icons/bootstrap.svg' },
  ],
  // Cloud and tools
  [
    { name: 'Azure', logo: 'icons/azure.svg' },
    { name: 'Azure DevOps', logo: 'icons/azuredevops.svg' },
    { name: 'Docker', logo: 'icons/docker.svg' },
    { name: 'Firebase', logo: 'icons/firebase.svg' },
    { name: 'Git', logo: 'icons/git.svg' },
    { name: 'GitHub', logo: 'icons/github-stack.svg' },
  ],
];

export const LINKEDIN = PROFILE.socialLinks.find((link) => link.network === 'linkedin')!;
