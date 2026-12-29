export type Locale = 'en' | 'zh';

export const UI = {
  en: {
    htmlLang: 'en',
    siteTitle: 'Xixian Huang',
    siteDescription:
      'Applied AI engineer in Sydney. Systems write-ups, films, and bird photos.',
    nav: {
      writing: 'Writing',
      photos: 'Photos',
      about: 'About',
      switchLabel: '中文',
      switchTitle: '切换到中文',
    },
    home: {
      headline: "Hi, I'm Xixian Huang.",
      intro1:
        'I build applied AI systems and agent evals in Sydney during the day. Off the clock, I try to stay anchored in the real world: watching way too many films (1,000+ and counting), swimming slow laps, and hauling a 300mm lens out to chase birds.',
      intro2:
        'Less of a resume, more of a shelf for things I built, movies that stuck around, and frames from the camera roll.',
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
    siteTitle: '黄曦贤 · Xixian Huang',
    siteDescription: '在悉尼做应用 AI 工程。折腾过的系统、看过的片子和相机里的鸟。',
    nav: {
      writing: '文章',
      photos: '照片',
      about: '关于',
      switchLabel: 'EN',
      switchTitle: 'Switch to English',
    },
    home: {
      headline: '你好，我是黄曦贤',
      intro1:
        '白天在悉尼做应用 AI，给各种 Agent 写评测和自动化工具；下班后尽量回归现实世界：看电影（攒了一千多部）、游蛙泳、背着 300mm 镜头去海边和公园蹲鸟。',
      intro2:
        '这里不按简历写，想到什么放什么：折腾过的系统、看完后劲大的片子，还有相机里挑出来的照片。',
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
      pageTitle: '关于 — 黄曦贤',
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
