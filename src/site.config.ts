export const SITE = {
  blogName: 'MiLin',
  blogNameZh: '密林',
  name: 'Xixian Huang',
  shortName: 'Heyin',
  handle: 'heyinwong',
  title: 'MiLin',
  description: 'Trying to stay in the real world. Tech notes, films, and photos.',
  url: 'https://heyinwong.github.io',
  location: 'Sydney, Australia',
  links: {
    github: 'https://github.com/heyinwong',
    linkedin: 'https://www.linkedin.com/in/xixianhuang/',
    rss: '/rss.xml',
  },
} as const;

export const CATEGORIES = ['All', 'Tech', 'Essays', 'Notes'] as const;
export type PostCategory = Exclude<(typeof CATEGORIES)[number], 'All'>;

export const PHOTO_TAGS = ['All', 'Birds', 'Sydney', 'Film', 'Moments'] as const;
export type PhotoTag = Exclude<(typeof PHOTO_TAGS)[number], 'All'>;
