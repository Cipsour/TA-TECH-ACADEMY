/**
 * SEO phía máy chủ: mỗi URL công khai trả về HTML có đủ title/description/canonical/OG/JSON-LD
 * và nội dung đã dựng sẵn trong #root (Google, ChatGPT, Zalo đọc được khi không chạy JS).
 * Trình duyệt nạp xong thì React vẽ lại đúng các component này nên người xem không thấy nháy.
 */
import fs from 'fs';
import path from 'path';
import express, { type Express, type Response } from 'express';
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { lessonBySlug, library } from '../src/content/ai/library';
import { DOCS, DOC_GROUP_LABEL, TRACKS, getDoc, getTrack, type DocMeta, type Track } from '../src/content/learn';
import { SiteActionsProvider } from '../src/context/SiteActions';
import { OFFERINGS, todayVN } from '../src/data/offerings';
import { currentOfferings, offeringsSignature } from '../src/lib/openings';
import { TEACHER } from '../src/data/teacher';
import { AiLessonPage } from '../src/components/ai/AiLessonPage';
import { AiLibraryPage } from '../src/components/ai/AiLibraryPage';
import { ParentPage } from '../src/components/lms/ParentPage';
import { PracticePage } from '../src/components/practice/PracticePage';
import { GameCoursePage } from '../src/components/course/GameCoursePage';
import { CaseStudyPage } from '../src/components/case-study/CaseStudyPage';
import { FAQS as GAME_FAQS } from '../src/content/game-course';
import { PracticeLessonPage } from '../src/components/practice/PracticeLessonPage';
import { playableLessons, practiceLessonById } from '../src/lib/practice';
import { buildFaqs } from '../src/components/home/FaqSection';
import { HomePage } from '../src/components/home/HomePage';
import { PublicShell } from '../src/components/layout/PublicShell';
import { CareersPage } from '../src/components/learn/CareersPage';
import { DocView } from '../src/components/learn/DocView';
import { DocsPage } from '../src/components/learn/DocsPage';
import { LEARN_ONLINE_FAQ, LearnOnlinePage } from '../src/components/learn/LearnOnlinePage';
import { LearnTeaser } from '../src/components/learn/LearnTeaser';
import { NotFoundPage } from '../src/components/learn/NotFoundPage';
import { TrackPage } from '../src/components/learn/TrackPage';
import { PrivacyPage } from '../src/components/learn/PrivacyPage';
import { TracksPage } from '../src/components/learn/TracksPage';
import { MarkdownBase, extractToc } from '../src/components/learn/markdownParts';
import {
  AI_LIBRARY_META, CAREERS_META, DOCS_META, HOME_META, LEARN_ONLINE_META, NOT_FOUND_META, PARENT_META, PRACTICE_META, PRIVACY_META, RESET_PASSWORD_META, practiceLessonMeta, SITE_NAME, SITE_URL, STAFF_META, STUDENT_META, TRACKS_META,
  aiLessonMeta, docMeta, trackMeta, type PageMeta, GAME_COURSE_META, CASE_STUDY_META,
} from '../src/components/learn/meta';
import { PATHS, parseRoute, type Route } from '../src/lib/router';
import { legacyRedirect } from '../src/lib/legacyRedirects';
import { ZALO_PHONE, ZALO_URL } from '../src/lib/zalo';

type JsonLd = Record<string, unknown>;

export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
/** JSON nằm trong <script>: chặn "</script>" và ký tự xuống dòng đặc biệt của JS. */
export function jsonForScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

/* ---------------- JSON-LD ---------------- */
const ORG_ID = `${SITE_URL}/#to-chuc`;
const TEACHER_LD: JsonLd = { '@type': 'Person', name: TEACHER.name.replace(/^Thầy /, ''), jobTitle: 'Giáo viên Tin học', url: `${SITE_URL}/#ve-thay` };
const ORG_LD: JsonLd = {
  '@type': 'EducationalOrganization', '@id': ORG_ID, name: SITE_NAME, url: `${SITE_URL}/`, telephone: `+84${ZALO_PHONE.slice(1)}`, sameAs: [ZALO_URL], founder: TEACHER_LD,
};
const ORG_REF: JsonLd = { '@type': 'EducationalOrganization', '@id': ORG_ID, name: SITE_NAME, url: `${SITE_URL}/` };

const breadcrumb = (items: { name: string; path: string }[]): JsonLd => ({
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Trang chủ', path: '/' }, ...items].map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: SITE_URL + it.path })),
});
const faqPage = (items: readonly { q: string; a: string }[]): JsonLd => ({
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});
const itemList = (items: { name: string; path: string }[]): JsonLd => ({
  '@type': 'ItemList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, url: SITE_URL + it.path })),
});

function courseLd(t: Track): JsonLd {
  const o = t.status === 'open' && t.courseId ? currentOfferings().find((x) => x.courseId === t.courseId) : undefined;
  const upcoming = o?.intakes.filter((i) => i.startDate > todayVN()) ?? [];
  const minutes = t.totalSessions * t.sessionMinutes;
  const workload = `PT${Math.floor(minutes / 60)}H${minutes % 60 ? `${minutes % 60}M` : ''}`;
  const instance = { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: workload, instructor: TEACHER_LD };
  return {
    '@type': 'Course',
    name: t.title,
    description: t.description,
    url: SITE_URL + PATHS.track(t.slug),
    inLanguage: 'vi',
    provider: ORG_REF,
    coursePrerequisites: t.prerequisites,
    teaches: t.outcomes,
    syllabusSections: t.phases.map((p) => ({ '@type': 'Syllabus', name: p.title, description: p.goal })),
    hasCourseInstance: upcoming.length > 0 ? upcoming.map((i) => ({ ...instance, startDate: i.startDate, ...(i.endDate ? { endDate: i.endDate } : {}) })) : instance,
    // Học phí tính theo feeUnit (khóa, học phần, tháng), ghi rõ trong description để không bị hiểu là giá trọn lộ trình
    ...(o ? { offers: { '@type': 'Offer', category: 'Paid', price: o.fee, priceCurrency: 'VND', description: `Học phí cho 1 ${o.feeUnit}`, url: SITE_URL + PATHS.track(t.slug) } } : {}),
  };
}

const docLd = (d: DocMeta): JsonLd => ({
  '@type': ['LearningResource', 'TechArticle'],
  headline: d.title,
  name: d.title,
  description: d.description,
  url: SITE_URL + PATHS.doc(d.slug),
  inLanguage: 'vi',
  dateModified: d.updated,
  timeRequired: `PT${d.readMinutes}M`,
  educationalLevel: d.level,
  learningResourceType: { 'bai-hoc': 'Bài học', 'cheat-sheet': 'Bảng tra', 'bai-tap': 'Bài tập', 'huong-dan': 'Hướng dẫn' }[d.kind],
  about: DOC_GROUP_LABEL[d.group],
  isAccessibleForFree: true,
  author: TEACHER_LD,
  publisher: ORG_REF,
  image: `${SITE_URL}/og.png`,
});

/* ---------------- Dựng trang ---------------- */
interface Page {
  status: 200 | 404;
  meta: PageMeta;
  jsonLd: JsonLd[];
  body: string;
}

const shell = (page: Route['page'], content: ReactElement): string =>
  renderToStaticMarkup(
    h('div', { className: 'min-h-screen bg-paper text-ink' }, h(SiteActionsProvider, null, h(PublicShell, { page, children: content }))),
  );

const notFound = (): Page => ({ status: 404, meta: NOT_FOUND_META, jsonLd: [], body: shell('not-found', h(NotFoundPage)) });

async function buildPage(route: Route, contentDir: string): Promise<Page> {
  switch (route.page) {
    case 'home':
      return {
        status: 200, meta: HOME_META,
        jsonLd: [ORG_LD, { '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/`, inLanguage: 'vi' }, faqPage(buildFaqs()),
          itemList(OFFERINGS.flatMap((o) => TRACKS.filter((t) => t.courseId === o.courseId && t.status === 'open').map((t) => ({ name: t.title, path: PATHS.track(t.slug) }))))],
        body: shell('home', h(HomePage, { teaser: h(LearnTeaser) })),
      };
    case 'tracks':
      return {
        status: 200, meta: TRACKS_META,
        jsonLd: [breadcrumb([{ name: 'Lộ trình', path: PATHS.tracks }]), itemList(TRACKS.map((t) => ({ name: t.title, path: PATHS.track(t.slug) })))],
        body: shell('tracks', h(TracksPage)),
      };
    case 'track': {
      const t = getTrack(route.slug);
      if (!t) return notFound();
      return {
        status: 200, meta: trackMeta(t),
        jsonLd: [courseLd(t), breadcrumb([{ name: 'Lộ trình', path: PATHS.tracks }, { name: t.shortName, path: PATHS.track(t.slug) }]), ...(t.faq.length > 0 ? [faqPage(t.faq)] : [])],
        body: shell('track', h(TrackPage, { slug: t.slug })),
      };
    }
    case 'docs':
      return {
        status: 200, meta: DOCS_META,
        jsonLd: [breadcrumb([{ name: 'Tài liệu miễn phí', path: PATHS.docs }]), itemList(DOCS.map((d) => ({ name: d.title, path: PATHS.doc(d.slug) })))],
        body: shell('docs', h(DocsPage)),
      };
    case 'doc': {
      const d = getDoc(route.slug);
      if (!d) return notFound();
      // react-markdown chỉ có bản ESM: import động để chạy được cả khi server đóng gói dạng CommonJS
      const [md, { default: engine }, { default: gfm }] = await Promise.all([
        fs.promises.readFile(path.join(contentDir, `${d.slug}.md`), 'utf8'),
        import('react-markdown'),
        import('remark-gfm'),
      ]);
      const toc = extractToc(md);
      return {
        status: 200, meta: docMeta(d),
        jsonLd: [docLd(d), breadcrumb([{ name: 'Tài liệu miễn phí', path: PATHS.docs }, { name: d.title, path: PATHS.doc(d.slug) }])],
        body: shell('doc', h(DocView, { doc: d, toc, body: h(MarkdownBase, { engine, gfm, toc, children: md }) })),
      };
    }
    case 'learn-online':
      return {
        status: 200, meta: LEARN_ONLINE_META,
        jsonLd: [breadcrumb([{ name: 'Học online', path: PATHS.learnOnline }]), faqPage(LEARN_ONLINE_FAQ)],
        body: shell('learn-online', h(LearnOnlinePage)),
      };
    case 'careers':
      return {
        status: 200, meta: CAREERS_META,
        jsonLd: [breadcrumb([{ name: 'Hướng nghiệp', path: PATHS.careers }])],
        body: shell('careers', h(CareersPage)),
      };
    case 'ai-library':
      return {
        status: 200, meta: AI_LIBRARY_META,
        jsonLd: [breadcrumb([{ name: 'Học cùng AI', path: PATHS.aiLibrary }]), itemList(library.map((l) => ({ name: l.title, path: PATHS.aiLesson(l.id) })))],
        body: shell('ai-library', h(AiLibraryPage)),
      };
    case 'ai-lesson': {
      const l = lessonBySlug(route.slug);
      if (!l) return notFound();
      return {
        status: 200, meta: aiLessonMeta(l),
        jsonLd: [
          {
            '@type': 'LearningResource', name: l.title, description: l.hook, url: SITE_URL + PATHS.aiLesson(l.id), inLanguage: 'vi',
            learningResourceType: 'Bài học', isAccessibleForFree: true, author: TEACHER_LD, publisher: ORG_REF, image: `${SITE_URL}/og.png`,
          },
          breadcrumb([{ name: 'Học cùng AI', path: PATHS.aiLibrary }, { name: l.title, path: PATHS.aiLesson(l.id) }]),
        ],
        body: shell('ai-lesson', h(AiLessonPage, { slug: route.slug })),
      };
    }
    case 'practice':
      return {
        status: 200, meta: PRACTICE_META,
        jsonLd: [breadcrumb([{ name: 'Học thử', path: PATHS.practice }]), itemList(playableLessons().map((l) => ({ name: l.title, path: PATHS.practiceLesson(l.id) })))],
        body: shell('practice', h(PracticePage)),
      };
    case 'practice-lesson': {
      const l = practiceLessonById(route.slug);
      if (!l) return notFound();
      return {
        status: 200, meta: practiceLessonMeta(l),
        jsonLd: [
          {
            '@type': 'LearningResource', name: l.title, description: l.goal, url: SITE_URL + PATHS.practiceLesson(l.id), inLanguage: 'vi',
            learningResourceType: 'Bài thực hành', interactivityType: 'active', isAccessibleForFree: true, author: TEACHER_LD, publisher: ORG_REF, image: `${SITE_URL}/og.png`,
          },
          breadcrumb([{ name: 'Học thử', path: PATHS.practice }, { name: l.title, path: PATHS.practiceLesson(l.id) }]),
        ],
        body: shell('practice-lesson', h(PracticeLessonPage, { slug: route.slug })),
      };
    }
    case 'game-course':
      return {
        status: 200, meta: GAME_COURSE_META,
        jsonLd: [
          { '@type': 'Course', name: 'Lập trình game 2D cho học sinh', description: GAME_COURSE_META.description, url: SITE_URL + PATHS.gameCourse, inLanguage: 'vi', provider: ORG_REF,
            hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online' } },
          faqPage(GAME_FAQS.map((f) => ({ q: f.q, a: f.a }))),
          breadcrumb([{ name: 'Lập trình game 2D', path: PATHS.gameCourse }]),
        ],
        body: shell('game-course', h(GameCoursePage)),
      };
    case 'case-study':
      return { status: 200, meta: CASE_STUDY_META, jsonLd: [], body: shell('case-study', h(CaseStudyPage)) };
    case 'parent': return { status: 200, meta: PARENT_META, jsonLd: [], body: shell('parent', h(ParentPage)) };
    case 'privacy':
      return { status: 200, meta: PRIVACY_META, jsonLd: [breadcrumb([{ name: 'Quyền riêng tư', path: PATHS.privacy }])], body: shell('privacy', h(PrivacyPage)) };
    case 'reset-password': return { status: 200, meta: RESET_PASSWORD_META, jsonLd: [], body: '' };
    case 'student': return { status: 200, meta: STUDENT_META, jsonLd: [], body: '' };
    case 'staff': return { status: 200, meta: STAFF_META, jsonLd: [], body: '' };
    default: return notFound();
  }
}

export function renderHead(meta: PageMeta, jsonLd: JsonLd[], type: 'website' | 'article' = 'website'): string {
  const title = escapeHtml(meta.title);
  const description = escapeHtml(meta.description);
  const url = meta.path === null ? null : escapeHtml(SITE_URL + meta.path);
  const graph = jsonLd.filter((x) => !(Array.isArray(x.itemListElement) && x.itemListElement.length === 0));
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    url ? `<link rel="canonical" href="${url}" />` : '<meta name="robots" content="noindex" />',
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    '<meta property="og:locale" content="vi_VN" />',
    ...(url ? [`<meta property="og:url" content="${url}" />`] : []),
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${SITE_URL}/og.png" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    ...(graph.length > 0 ? [`<script type="application/ld+json" data-seo>${jsonForScript({ '@context': 'https://schema.org', '@graph': graph })}</script>`] : []),
  ].join('\n    ');
}

const HEAD_RE = /<!--seo-head-->[\s\S]*?<!--\/seo-head-->/;
const ROOT = '<div id="root"></div>';

export function injectPage(template: string, head: string, body: string): string {
  if (!HEAD_RE.test(template) || !template.includes(ROOT)) throw new Error('index.html thiếu dấu <!--seo-head--> hoặc <div id="root"></div>');
  // Dùng hàm thay thế để ký tự "$" trong nội dung không bị hiểu là mẫu
  return template.replace(HEAD_RE, () => head).replace(ROOT, () => `<div id="root">${body}</div>`);
}

/* ---------------- sitemap, robots ---------------- */
export function buildSitemap(): string {
  const latest = DOCS.map((d) => d.updated).sort().at(-1);
  const urls: { path: string; lastmod?: string }[] = [
    { path: PATHS.home },
    { path: PATHS.tracks },
    ...TRACKS.map((t) => ({ path: PATHS.track(t.slug) })),
    { path: PATHS.docs, lastmod: latest },
    ...DOCS.map((d) => ({ path: PATHS.doc(d.slug), lastmod: d.updated })),
    { path: PATHS.learnOnline },
    { path: PATHS.careers },
    { path: PATHS.aiLibrary },
    ...library.map((l) => ({ path: PATHS.aiLesson(l.id) })),
    { path: PATHS.practice },
    ...playableLessons().map((l) => ({ path: PATHS.practiceLesson(l.id) })),
    { path: PATHS.gameCourse },
    { path: PATHS.privacy },
    ...(CASE_STUDY_META.path ? [{ path: CASE_STUDY_META.path }] : []),
  ];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url><loc>${escapeHtml(SITE_URL + u.path)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`),
    '</urlset>',
    '',
  ].join('\n');
}
export const ROBOTS_TXT = ['User-agent: *', `Disallow: ${PATHS.student}`, `Disallow: ${PATHS.staff}`, 'Disallow: /api', '', `Sitemap: ${SITE_URL}/sitemap.xml`, ''].join('\n');

/* ---------------- Gắn vào Express ---------------- */
/** Gọi SAU mọi route /api. Phục vụ file tĩnh trong dist và HTML cho mọi URL còn lại. */
export function registerSeo(app: Express, distPath: string, contentDir = path.join(process.cwd(), 'content/tai-lieu')): void {
  let template: string | null = null;
  const cache = new Map<string, { status: number; html: string }>();
  let cacheVersion = '';

  const getPage = async (route: Route): Promise<{ status: number; html: string }> => {
    template ??= await fs.promises.readFile(path.join(distPath, 'index.html'), 'utf8');
    // Lịch khai giảng phụ thuộc ngày (giờ Việt Nam) và lớp thầy mở: đổi thì dựng lại
    const version = todayVN() + offeringsSignature();
    if (version !== cacheVersion) {
      cache.clear();
      cacheVersion = version;
    }
    // Slug lạ dùng chung 1 mục cache để không ai làm đầy bộ nhớ bằng URL ngẫu nhiên
    const known = route.page === 'track' ? getTrack(route.slug) : route.page === 'doc' ? getDoc(route.slug) : route.page === 'ai-lesson' ? lessonBySlug(route.slug) : true;
    const key = !known ? 'not-found' : 'slug' in route ? `${route.page}/${route.slug}` : route.page;
    const hit = cache.get(key);
    if (hit) return hit;
    const page = await buildPage(known ? route : { page: 'not-found' }, contentDir);
    const result = { status: page.status, html: injectPage(template, renderHead(page.meta, page.jsonLd, (route.page === 'doc' || route.page === 'ai-lesson') && known ? 'article' : 'website'), page.body) };
    if (version === cacheVersion) cache.set(key, result);
    return result;
  };

  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send(ROBOTS_TXT);
  });
  app.get('/sitemap.xml', (_req, res) => {
    res.type('application/xml').send(buildSitemap());
  });
  app.get('/index.html', (_req, res) => res.redirect(301, '/'));
  // Đường dẫn của bản cũ (vps-live) → trang v2
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const q = req.url.indexOf('?');
    const target = legacyRedirect(req.path, q >= 0 ? req.url.slice(q) : '');
    return target ? res.redirect(301, target) : next();
  });

  // dist cũng chứa bản đóng gói của máy chủ: không cho tải về
  app.use((req, res, next) => {
    let file = req.path;
    try {
      file = decodeURIComponent(req.path);
    } catch {
      // "%" sai cú pháp: để express.static trả lỗi 400
    }
    if (/server\.cjs/i.test(file)) res.status(404).type('text/plain').send('Không tìm thấy file.');
    else next();
  });

  app.use(
    express.static(distPath, {
      index: false,
      redirect: false,
      setHeaders: (res: Response, file: string) => {
        if (/-[\w-]{8}\.(?:js|css)$/.test(file)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      },
    }),
  );

  app.get('*', async (req, res) => {
    if (req.path === '/api' || req.path.startsWith('/api/')) {
      res.status(404).json({ success: false, error: 'Không có API này.' });
      return;
    }
    // Bỏ dấu "/" cuối; gộp "//" ở đầu để không bị lợi dụng chuyển hướng sang tên miền khác
    if (req.path.length > 1 && req.path.endsWith('/')) {
      const clean = `/${req.path.replace(/^[/\\]+|[/\\]+$/g, '')}`;
      const query = req.originalUrl.indexOf('?');
      res.redirect(301, clean + (query >= 0 ? req.originalUrl.slice(query) : ''));
      return;
    }
    if (/\.[a-z0-9]{2,5}$/i.test(req.path)) {
      res.status(404).type('text/plain').send('Không tìm thấy file.');
      return;
    }
    res.setHeader('Cache-Control', 'no-cache');
    const route = parseRoute(req.path);
    if (route.page === 'student' || route.page === 'staff' || route.page === 'parent' || route.page === 'reset-password') res.setHeader('X-Robots-Tag', 'noindex');
    try {
      const page = await getPage(route);
      res.status(page.status).type('html').send(page.html);
    } catch (err) {
      // Dựng HTML tĩnh lỗi thì vẫn trả app để người dùng xem được bằng trình duyệt
      console.error('Lỗi dựng HTML cho', route.page, err);
      res.sendFile(path.join(distPath, 'index.html'));
    }
  });
}
