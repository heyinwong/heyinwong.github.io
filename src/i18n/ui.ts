export type Locale = 'en' | 'zh';

export const UI = {
  en: {
    htmlLang: 'en',
    siteTitle: 'Xixian Huang — Writing, Systems & Field Notes',
    siteDescription:
      'Applied AI engineer in Sydney writing about agentic evaluation, software systems, films, birding, and everyday moments.',
    nav: {
      writing: 'Writing',
      photos: 'Photos',
      about: 'About',
      switchLabel: '中文',
      switchTitle: 'Switch to Chinese (中文)',
    },
    home: {
      headline: 'Writing on systems, applied AI, films, and quiet observations from Sydney.',
      intro:
        'I’m Xixian Huang. Day-to-day I build offline agent evaluations and automation tools at CommBank; previously I worked on abnormal trading automation at Binance. Outside work, I log films, watch for birds on weekend walks, and keep notes on what holds up.',
      writingSection: 'Writing',
      momentsSection: 'Moments & Frames',
      allFrames: 'All frames →',
      emptyCategory: 'Nothing filed under this category yet.',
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
      backToIndex: 'Index',
      contents: 'Contents',
      updated: 'Updated',
      draft: 'Draft',
      prev: '← Previous',
      next: 'Next →',
      otherLangLabel: '阅读中文版',
      crossPostPrefix: 'Canonical URL on this site — cross-posted to',
    },
    photos: {
      title: 'Photos & Moments',
      intro:
        'Small frames from around Sydney — birds spotted on walks, morning light, and quiet everyday moments. Click any print to view it full-size with details.',
      frameSingular: 'frame',
      framePlural: 'frames',
      emptyTag: 'No frames under this tag yet.',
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
      description:
        'Applied AI engineer in Sydney working on agentic workflows, offline evaluation harnesses, and WebMCP experimentation.',
    },
    search: {
      placeholder: 'Search posts, photos, tags, or commands…',
      empty: 'No matching posts or commands.',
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
    siteTitle: 'Xixian Huang — 写作、系统与日常记录',
    siteDescription:
      '在悉尼做应用 AI 工程与自动化，记录系统实践、AI 评测、电影、观鸟和生活片段。',
    nav: {
      writing: '写作',
      photos: '瞬间',
      about: '关于',
      switchLabel: 'EN',
      switchTitle: 'Switch to English',
    },
    home: {
      headline: '写给系统、应用 AI、电影，以及悉尼日常里的安静观察。',
      intro:
        '我是 Xixian（黄熙贤），目前在悉尼 CommBank 做应用 AI 工程、离线 Agent 评测框架和自动化工具；此前在 Binance 异常交易团队，与数据科学、风控策略和运营合作落地 AI 自动化。工作之外看很多电影、周末散步顺便观鸟，把经得起时间检验的东西记在这里。',
      writingSection: '写作',
      momentsSection: '瞬间与光影',
      allFrames: '全部相片 →',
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
      Moments: '瞬间',
    },
    article: {
      backToIndex: '目录',
      contents: '目录',
      updated: '更新于',
      draft: '草稿',
      prev: '← 上一篇',
      next: '下一篇 →',
      otherLangLabel: 'Read in English',
      crossPostPrefix: '本文规范链接位于本站，同时交叉发布于',
    },
    photos: {
      title: '瞬间与相片',
      intro:
        '悉尼日常里留下的小画面——周末散步遇到的鸟、晨光与随手拍下的片段。点击任意一张相纸可查看大图与拍摄记录。',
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
      description: '在悉尼从事应用 AI 工程、Agent 工作流与离线评测框架建设。',
    },
    search: {
      placeholder: '搜索文章、相片、标签或快捷操作…',
      empty: '没有找到匹配的文章或指令。',
      navigate: '切换',
      open: '打开',
      postBadge: '文章',
      photoBadge: '相片',
      actionBadge: '操作',
    },
    footer: {
      location: '悉尼',
      photos: '瞬间',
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
