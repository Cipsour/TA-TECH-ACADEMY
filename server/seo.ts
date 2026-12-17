import { indexableRoutes, pageMeta, type PageMeta } from "../src/routes";

/** Miền công khai dùng cho canonical, OG và sitemap. */
export function siteOrigin(): string {
  const raw = (process.env.PUBLIC_ORIGIN || "https://tuananhtinhoc.info.vn").trim();
  return raw.replace(/\/+$/, "");
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function canonicalFor(slug: string): string {
  return slug === "home" ? siteOrigin() + "/" : siteOrigin() + "/" + slug;
}

const SEO_START = "<!-- seo:start -->";
const SEO_END = "<!-- seo:end -->";

function structuredData(slug: string, meta: PageMeta): string {
  const org = {
    "@type": "EducationalOrganization",
    "@id": siteOrigin() + "/#organization",
    name: "TA Tech Academy",
    alternateName: "Học viện TA Tech Academy",
    url: siteOrigin() + "/",
    description: "Đào tạo Tin học, lập trình, luyện thi HSG & Olympic và ứng dụng AI cho học sinh.",
    founder: { "@type": "Person", name: "Nguyễn Tuấn Anh" },
    areaServed: "VN",
    address: { "@type": "PostalAddress", addressCountry: "VN" },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+84901315275",
      contactType: "admissions",
      availableLanguage: ["vi"],
    },
  };

  if (slug === "home") {
    return JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        org,
        {
          "@type": "WebSite",
          "@id": siteOrigin() + "/#website",
          url: siteOrigin() + "/",
          name: "TA Tech Academy",
          inLanguage: "vi-VN",
          publisher: { "@id": siteOrigin() + "/#organization" },
        },
      ],
    });
  }

  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      org,
      {
        "@type": "WebPage",
        "@id": canonicalFor(slug) + "#webpage",
        url: canonicalFor(slug),
        name: meta.title,
        description: meta.description,
        inLanguage: "vi-VN",
        isPartOf: { "@id": siteOrigin() + "/#website" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Trang chủ", item: siteOrigin() + "/" },
          { "@type": "ListItem", position: 2, name: meta.title, item: canonicalFor(slug) },
        ],
      },
    ],
  });
}

/** Sinh khối thẻ meta cho một route; nonce dùng cho CSP script-src. */
export function renderHead(slug: string, nonce: string): string {
  const meta = pageMeta(slug);
  const canonical = canonicalFor(slug);
  const image = siteOrigin() + "/assets/images/AI-assistant.jpg";
  const tags = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<link rel="canonical" href="${canonical}" />`,
    meta.noindex
      ? `<meta name="robots" content="noindex, nofollow" />`
      : `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="TA Tech Academy" />`,
    `<meta property="og:locale" content="vi_VN" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<script type="application/ld+json" nonce="${nonce}">${structuredData(slug, meta)}</script>`,
  ];
  return tags.join("\n    ");
}

/** Thay khối SEO trong index.html bằng thẻ của route hiện tại. */
export function renderDocument(template: string, slug: string, nonce: string): string {
  const start = template.indexOf(SEO_START);
  const end = template.indexOf(SEO_END);
  if (start === -1 || end === -1 || end < start) return template;
  return (
    template.slice(0, start + SEO_START.length) +
    "\n    " +
    renderHead(slug, nonce) +
    "\n    " +
    template.slice(end)
  );
}

export function sitemapXml(): string {
  const today = new Date().toISOString().slice(0, 10);
  const rows = indexableRoutes()
    .map(
      ({ path, meta }) =>
        `  <url>\n    <loc>${siteOrigin()}${path}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${(meta.priority ?? 0.5).toFixed(2)}</priority>\n  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows}\n</urlset>\n`;
}

export function robotsTxt(): string {
  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /api/",
    "Disallow: /lms",
    "Disallow: /cong-hoc-vien",
    "",
    `Sitemap: ${siteOrigin()}/sitemap.xml`,
    "",
  ].join("\n");
}
