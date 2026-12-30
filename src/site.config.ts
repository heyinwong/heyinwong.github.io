export const SITE = {
  blogName: 'MiLin',
  blogNameZh: '密林',
  tagline: '尽量回归现实世界！',
  author: 'Heyin',
  fullName: 'Xixian Huang',
  handle: 'heyinwong',
  title: 'MiLin',
  description: 'Personal notes on systems, applied AI, films, and bird photography from Sydney.',
  url: 'https://heyinwong.github.io',
  location: 'Sydney',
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
