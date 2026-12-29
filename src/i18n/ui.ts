export type Locale = 'en' | 'zh';

export const UI = {
  en: {
    htmlLang: 'en',
    siteTitle: 'Xixian Huang',
    siteDescription:
      'Applied AI engineer in Sydney. Technical notes, film reviews, and photos.',
    nav: {
      writing: 'Writing',
      photos: 'Photos',
      about: 'About',
      switchLabel: '中文',
      switchTitle: '切换到中文',
    },
    home: {
      headline: 'Xixian Huang',
      intro1:
        'Applied AI engineer in Sydney, working on agent evals and automation at CommBank. Previously worked on abnormal trading automation at Binance.',
      intro2:
        'Outside work I watch a lot of films, swim, and take photos of birds on weekends. Notes, write-ups, and photos go here.',
      writingSection: 'Writing',
      momentsSection: 'Photos',
      allFrames: 'All photos →',
      emptyCategory: 'No posts here yet.',
    },
    categories: {
      All: 'All',
      Tech: 'Tech',
      Essays: 'Essays',
      Notes: 'Notes',
    },
    photoTags: {
      All: 'All',
      Birds: 'Birds',
      Sydney: 'Sydney',
      Film: 'Film',
      Moments: 'Moments',
    },
    article: {
      backToIndex: 'Back',
      contents: 'On this page',
      updated: 'Updated',
      draft: 'Draft',
      prev: '← Previous',
      next: 'Next →',
      otherLangLabel: '中文版',
      crossPostPrefix: 'Also posted on',
    },
    photos: {
      title: 'Photos',
      intro: 'Shot on a Fujifilm X-T3 around Sydney and New South Wales.',
      frameSingular: 'photo',
      framePlural: 'photos',
      emptyTag: 'No photos under this tag yet.',
      spec: {
        location: 'Location',
        date: 'Date',
        tag: 'Tag',
        camera: 'Camera',
      },
    },
    about: {
      title: 'About',
      pageTitle: 'About — Xixian Huang',
      description: 'Applied AI engineer in Sydney working on agent evals and automation.',
    },
    search: {
      placeholder: 'Search posts, photos, or actions…',
      empty: 'No results.',
      navigate: 'navigate',
      open: 'open',
      postBadge: 'Post',
      photoBadge: 'Photo',
      actionBadge: 'Action',
    },
    footer: {
      location: 'Sydney',
      photos: 'Photos',
      rss: 'RSS',
    },
  },
  zh: {
    htmlLang: 'zh-Hans',
    siteTitle: 'Xixian Huang',
    siteDescription: '在悉尼做应用 AI 工程。放些技术记录、影评随笔和照片。',
    nav: {
      writing: '文章',
      photos: '照片',
      about: '关于',
      switchLabel: 'EN',
      switchTitle: 'Switch to English',
    },
    home: {
      headline: 'Xixian Huang',
      intro1:
        '在悉尼 CommBank 做应用 AI 工程，平时主要搭 Agent 评测框架和自动化工具；此前在 Binance 异常交易团队做 AI 自动化。',
      intro2:
        '工作之外看电影、游泳、周末顺手拍拍鸟。这里放些技术记录、影评随笔和照片。',
      writingSection: '文章',
      momentsSection: '照片',
      allFrames: '全部照片 →',
      emptyCategory: '这个分类下暂时还没有文章。',
    },
    categories: {
      All: '全部',
      Tech: '技术',
      Essays: '随笔',
      Notes: '杂记',
    },
    photoTags: {
      All: '全部',
      Birds: '观鸟',
      Sydney: '悉尼',
      Film: '电影',
      Moments: '日常',
    },
    article: {
      backToIndex: '返回',
      contents: '目录',
      updated: '更新于',
      draft: '草稿',
      prev: '← 上一篇',
      next: '下一篇 →',
      otherLangLabel: 'English',
      crossPostPrefix: '同时发布于',
    },
    photos: {
      title: '照片',
      intro: '用富士 X-T3 在悉尼和新州随手拍的一些照片。',
      frameSingular: '张',
      framePlural: '张',
      emptyTag: '这个标签下暂时还没有照片。',
      spec: {
        location: '地点',
        date: '日期',
        tag: '标签',
        camera: '器材',
      },
    },
    about: {
      title: '关于',
      pageTitle: '关于 — Xixian Huang',
      description: '在悉尼从事应用 AI 工程、Agent 评测框架与自动化工具开发。',
    },
    search: {
      placeholder: '搜索文章、照片或操作…',
      empty: '没有找到结果。',
      navigate: '切换',
      open: '打开',
      postBadge: '文章',
      photoBadge: '照片',
      actionBadge: '操作',
    },
    footer: {
      location: '悉尼',
      photos: '照片',
      rss: 'RSS',
    },
  },
} as const;

export function formatReadingTime(minutes: number, locale: Locale): string {
  const m = Math.max(1, Math.round(minutes));
  return locale === 'zh' ? `约 ${m} 分钟` : `${m} min read`;
}

export function formatShortReadingTime(minutes: number, locale: Locale): string {
  const m = Math.max(1, Math.round(minutes));
  return locale === 'zh' ? `${m} 分钟` : `${m} min`;
}
