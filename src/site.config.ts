export const SITE = {
  name: 'Xixian Huang',
  shortName: 'Xixian',
  handle: 'heyinwong',
  title: 'Xixian Huang — Writing, Systems & Field Notes',
  description:
    'Applied AI engineer in Sydney writing about agentic evaluation, software systems, films, birding, and everyday moments.',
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
