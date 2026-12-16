/**
 * SEO cho 2 route mới. Dùng chung cho client (React 19 đặt <title>/<meta> trong trang) và server
 * (server.ts chèn vào HTML để Google/Zalo/Facebook đọc được khi chưa chạy JS).
 */
import { CASE_STUDY_PATH, COURSE_META, COURSE_PATH, FAQS, SITE_ORIGIN } from '../content/game-course';
import { WORSE_AND_WORSE } from '../content/case-studies/worse-and-worse';
import { lastUpdated } from './progress';

export type RouteKey = 'game-course' | 'case-study' | 'home';

export interface PageMeta {
  key: RouteKey;
  path: string;
  title: string;
  description: string;
  canonical: string;
  ogImage: string;
  /** false → không cho index (case study đang ẩn) */
  indexable: boolean;
  jsonLd: Record<string, unknown>[];
  /** Nội dung chữ cho bản không JS */
  staticHtml: string;
}

export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/assets/images/og-game-2d.png`;

export function normalizePath(p: string): string {
  const clean = p.split(/[?#]/)[0] || '/';
  return clean.length > 1 ? clean.replace(/\/+$/, '') : clean;
}

export function matchRoute(pathname: string): RouteKey | null {
  const p = normalizePath(pathname);
  if (p === COURSE_PATH) return 'game-course';
  if (p === CASE_STUDY_PATH) return 'case-study';
  return null;
}

export const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** JSON an toàn khi nhúng trong <script>: chặn "</script>" và "<!--". */
export function safeJson(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

const ZALO_LINE = '<p><a href="https://zalo.me/0901315275">Đăng ký học thử miễn phí qua Zalo: 0901.315.275</a></p>';

export const HOME_META: PageMeta = {
  key: 'home',
  path: '/',
  title: 'TA Tech Academy – Lớp Tin học online cùng thầy Tuấn Anh',
  description:
    'Lớp Tin học online cùng thầy Tuấn Anh: IC3 Spark, MOS, lập trình Scratch & Python THCS, luyện thi HSG Tin, AI ứng dụng. Tối đa 5 bạn/lớp, học thử miễn phí, test đầu vào 3 phút.',
  canonical: `${SITE_ORIGIN}/`,
  ogImage: DEFAULT_OG_IMAGE,
  indexable: true,
  jsonLd: [],
  staticHtml: '',
};

export function getPageMeta(key: RouteKey): PageMeta {
  if (key === 'home') return HOME_META;
  if (key === 'game-course') {
    return {
      key,
      path: COURSE_PATH,
      title: COURSE_META.title,
      description: COURSE_META.description,
      canonical: `${SITE_ORIGIN}${COURSE_PATH}`,
      ogImage: DEFAULT_OG_IMAGE,
      indexable: true,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Course',
          name: 'Lập trình game 2D cho học sinh',
          description: COURSE_META.description,
          provider: { '@type': 'Organization', name: 'TA Tech Academy', url: SITE_ORIGIN },
          hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online' },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
        },
      ],
      staticHtml:
        `<h1>${esc(COURSE_META.heading)}</h1><p>${esc(COURSE_META.description)}</p>${ZALO_LINE}` +
        `<h2>Hỏi đáp</h2><ul>${FAQS.map((f) => `<li><strong>${esc(f.q)}</strong> ${esc(f.a)}</li>`).join('')}</ul>`,
    };
  }
  const cs = WORSE_AND_WORSE;
  const modified = lastUpdated(cs.journal) ?? undefined;
  const description = 'Hành trình thật của một bạn lớp 6 biến 5 trang sổ vẽ chì thành game chơi được, cập nhật sau từng mốc học.';
  return {
    key,
    path: CASE_STUDY_PATH,
    title: 'Case study: học sinh lớp 6 tự làm game từ tranh vẽ tay',
    description,
    canonical: `${SITE_ORIGIN}${CASE_STUDY_PATH}`,
    ogImage: cs.cover && cs.published ? `${SITE_ORIGIN}${cs.cover.src}` : DEFAULT_OG_IMAGE,
    indexable: cs.published,
    jsonLd: cs.published
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: 'Worse and Worse: từ 5 trang sổ vẽ tay đến game chơi được',
            description,
            author: { '@type': 'Person', name: 'Nguyễn Tuấn Anh' },
            publisher: { '@type': 'Organization', name: 'TA Tech Academy', url: SITE_ORIGIN },
            ...(modified ? { dateModified: modified } : {}),
          },
        ]
      : [],
    staticHtml: cs.published
      ? `<h1>Worse and Worse: từ 5 trang sổ vẽ tay đến game chơi được</h1><p>${esc(description)}</p><ul>${cs.startingPoint.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>${ZALO_LINE}`
      : `<h1>Case study đang tạm ẩn</h1><p><a href="${COURSE_PATH}">Xem khóa học lập trình game 2D</a></p>`,
  };
}

/** Thẻ <head> cho một trang (không gồm <title>). */
export function headTags(m: PageMeta): string {
  const tags = [
    `<meta data-seo="1" name="description" content="${esc(m.description)}" />`,
    `<link data-seo="1" rel="canonical" href="${esc(m.canonical)}" />`,
    `<meta data-seo="1" property="og:type" content="${m.key === 'case-study' ? 'article' : 'website'}" />`,
    `<meta data-seo="1" property="og:url" content="${esc(m.canonical)}" />`,
    `<meta data-seo="1" property="og:title" content="${esc(m.title)}" />`,
    `<meta data-seo="1" property="og:description" content="${esc(m.description)}" />`,
    `<meta data-seo="1" property="og:image" content="${esc(m.ogImage)}" />`,
    `<meta data-seo="1" name="twitter:card" content="summary_large_image" />`,
  ];
  if (!m.indexable) tags.push('<meta data-seo="1" name="robots" content="noindex" />');
  for (const ld of m.jsonLd) tags.push(`<script data-seo="1" type="application/ld+json">${safeJson(ld)}</script>`);
  return tags.join('\n    ');
}

/** Ghi đè title/meta trang chủ trong index.html bằng meta của route; chèn nội dung chữ vào #root. */
export function applyPageMeta(html: string, m: PageMeta): string {
  const stripped = html
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+(?:name="description"|property="og:[a-z:]+")[^>]*>\s*/gi, '');
  return stripped
    .replace('</head>', `    <title>${esc(m.title)}</title>\n    ${headTags(m)}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${m.staticHtml}</div>`);
}

/** sitemap.xml: trang chủ + route mới; case study chỉ có khi đã published. */
export function buildSitemap(): string {
  const urls = [`${SITE_ORIGIN}/`, `${SITE_ORIGIN}${COURSE_PATH}`];
  if (WORSE_AND_WORSE.published) urls.push(`${SITE_ORIGIN}${CASE_STUDY_PATH}`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`;
}
