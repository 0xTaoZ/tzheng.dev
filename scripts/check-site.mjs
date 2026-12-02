import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("dist");
const errors = [];
const pages = new Map();
async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(file);
    else if (file.endsWith(".html"))
      pages.set(file, await readFile(file, "utf8"));
  }
}
await walk(root);
const decode = (text) => text.replaceAll("&amp;", "&");
const resolveFile = async (url) => {
  let file = path.join(root, decodeURIComponent(url.pathname));
  try {
    if ((await stat(file)).isDirectory()) file = path.join(file, "index.html");
    await stat(file);
    return file;
  } catch {
    return null;
  }
};
for (const name of await readdir(path.join(root, "_astro")))
  if (name.endsWith(".css") && (await readFile(path.join(root, "_astro", name), "utf8")).includes("url(data:"))
    errors.push(`/_astro/${name}: inlined data: URL is blocked by the CSP`);
const titles = new Map();
for (const [file, html] of pages) {
  const route =
    `/${path.relative(root, file).replaceAll(path.sep, "/")}`.replace(
      /index\.html$/,
      "",
    );
  if (!html.includes("<main")) continue; // Verification files have no application layout.
  const fail = (message) => errors.push(`${route}: ${message}`);
  if ((html.match(/<h1(?:\s|>)/g) || []).length !== 1) fail("expected one h1");
  if ((html.match(/<main(?:\s|>)/g) || []).length !== 1)
    fail("expected one main landmark");
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  if (!title) fail("missing title");
  else if (titles.has(title)) fail(`duplicate title with ${titles.get(title)}`);
  else titles.set(title, route);
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
  if (description.length < 50 || description.length > 200)
    fail(`meta description length ${description.length}`);
  if (!html.includes('<link rel="canonical"')) fail("missing canonical link");
  const ogImage = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  if (!ogImage || !(await resolveFile(new URL(ogImage))))
    fail(`missing share image ${ogImage}`);
  const csp = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];
  if (!csp) fail("missing Content-Security-Policy");
  else {
    if (html.indexOf("Content-Security-Policy") > html.indexOf("<script"))
      fail("Content-Security-Policy must precede every script");
    for (const [, attributes, body] of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (/type="application\/ld\+json"/.test(attributes)) continue;
      const hash = `sha256-${createHash("sha256").update(body).digest("base64")}`;
      if (!csp.includes(`'${hash}'`)) fail("inline script is not allowed by the CSP");
    }
    for (const match of html.matchAll(/\b(?:src|href)="(https?:\/\/[^"/]+)/g)) {
      if (/<(?:img|script|source)[^>]*$/.test(html.slice(Math.max(0, match.index - 200), match.index)) && !csp.includes(match[1]) && match[1] !== "https://tzheng.dev")
        fail(`external resource not allowed by the CSP: ${match[1]}`);
    }
  }
  // Markup only: template strings inside inline scripts are not links.
  const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
  const ids = [...markup.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  if (new Set(ids).size !== ids.length) fail("duplicate IDs");
  for (const match of markup.matchAll(/\b(href|src)="([^"]+)"/g)) {
    const [, kind, raw] = match;
    if (/^(mailto:|tel:|data:|javascript:)/i.test(raw)) continue;
    const url = new URL(decode(raw), `https://tzheng.dev${route}`);
    if (url.origin !== "https://tzheng.dev") continue;
    const target = await resolveFile(url);
    if (!target) {
      fail(`missing ${kind}: ${raw}`);
      continue;
    }
    if (url.hash && kind === "href" && target.endsWith(".html")) {
      const targetHtml = pages.get(target) || (await readFile(target, "utf8"));
      const hash = decodeURIComponent(url.hash.slice(1));
      if (
        ![...targetHtml.matchAll(/\bid="([^"]+)"/g)].some(
          (id) => id[1] === hash,
        )
      )
        fail(`missing anchor: ${raw}`);
    }
  }
  for (const match of html.matchAll(
    /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
  )) {
    try {
      const data = JSON.parse(match[1]);
      const graph = data["@graph"] || [];
      if (!graph.some((item) => item["@id"] === "https://tzheng.dev/#person"))
        fail("missing shared identity");
      if (JSON.stringify(data).includes("#haitao-zheng"))
        fail("stale identity reference");
    } catch {
      fail("invalid structured data");
    }
  }
}
const home = pages.get(path.join(root, "index.html"));
assert(home, "Build the site before running the checker.");
assert(
  home.includes('id="contributions"'),
  "Homepage contribution section is missing.",
);
// Order decided by the site owner on 2026-12-02: the lead project, then
// security research, then upstream contributions.
assert(
  home.indexOf('id="projects"') < home.indexOf('id="security"') &&
    home.indexOf('id="security"') < home.indexOf('id="contributions"'),
  "Homepage order must be projects, security research, then open source.",
);
assert.equal(
  (home.match(/data-upstream-case=/g) || []).length,
  3,
  "Homepage must expose three representative upstream cases.",
);
for (const url of [
  "https://github.com/aws-cloudformation/cfn-lint/pull/4704",
  "https://github.com/pyinfra-dev/pyinfra/pull/1945",
  "https://github.com/prowler-cloud/prowler/pull/11837",
])
  assert(home.includes(url), `Homepage missing accepted patch ${url}`);

assert(
  !home.includes("cdn.tailwindcss.com"),
  "Homepage must serve local styles.",
);
assert(
  !home.includes("note-modal"),
  "Unused modal reader must not be published.",
);
const projectSection = home.slice(home.indexOf('id="projects"'), home.indexOf('id="notes"'));
assert(projectSection.indexOf('/projects/cloudtrail-quickscan/') < projectSection.indexOf('/projects/jsonl-lens/'), "Cloud investigation must lead the homepage projects.");
for (const slug of ['cloudtrail-quickscan', 'jsonl-lens', 'socket-state-triage', 'sentinel-ioc-toolkit']) assert(projectSection.includes(`/projects/${slug}/`), `Missing selected security tool ${slug}`);
assert(!projectSection.includes('/projects/cfn-lint-contribution/'), "Upstream work should not repeat in the homepage personal project section.");
const archive = pages.get(path.join(root, "articles/index.html"));
assert(archive && home.includes('href="/articles/"'), "Article archive must be reachable from the homepage.");
const feed = await readFile(path.join(root, "rss.xml"), "utf8");
for (const name of await readdir("src/content/articles")) {
  if (!name.endsWith(".md")) continue;
  const source = await readFile(path.join("src/content/articles", name), "utf8");
  const slug = source.match(/^slug: "([^"\n]+)"/m)?.[1] ?? name.replace(/\.md$/, "");
  const published = !/^status: "(?:draft|archived)"/m.test(source);
  const articlePage = pages.get(path.join(root, `articles/${slug}/index.html`));
  if (!published) {
    assert(!articlePage && !feed.includes(`/articles/${slug}/`) && !archive.includes(`/articles/${slug}/`), `Unpublished article leaked: ${slug}`);
    continue;
  }
  assert(articlePage && archive.includes(`/articles/${slug}/`) && feed.includes(`/articles/${slug}/`), `Article missing from publication surfaces: ${slug}`);
  const date = source.match(/^date: ["']?(\d{4}-\d{2}-\d{2})/m)?.[1];
  assert(date && articlePage.includes(`"datePublished":"${date}T00:00:00.000Z"`), `Publication date changed: ${slug}`);
  const project = source.match(/^project: "([^"\n]+)"/m)?.[1];
  if (project) assert(articlePage.includes(`href="/projects/${project}/"`), `Missing article project link: ${slug}`);
  const month = source.match(/^seriesMonth: "([^"\n]+)"/m)?.[1] ?? date.slice(0,7);
  assert(archive.includes(`id="month-${month}"`), `Missing archive month: ${month}`);
  if (source.includes("seriesMonth:")) assert(articlePage.includes("Reading series:"), `Unlabeled series date: ${slug}`);
  const item = [...feed.matchAll(/<item>([\s\S]*?)<\/item>/g)].find(match => match[1].includes(`/articles/${slug}/`));
  assert(item && item[1].includes(new Date(date).toUTCString()), `RSS date changed: ${slug}`);
}
const snapshot = JSON.parse(
  await readFile("src/data/contributions.json", "utf8"),
);
assert.equal(
  new Set(snapshot.merged.map((pr) => pr.url)).size,
  snapshot.merged.length,
  "Duplicate contribution records.",
);
const record = pages.get(path.join(root, "contributions/index.html"));
for (const pr of snapshot.merged)
  assert(record.includes(pr.url), `Missing contribution ${pr.url}`);
assert((await stat(path.join(root, "haitao-zheng-resume.pdf"))).size > 0, "Résumé PDF is missing.");
// The Pages artifact includes hidden files for /.well-known; nothing else may be hidden.
const hidden = [];
const findHidden = async (directory) => {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.name.startsWith(".") && path.relative(root, file) !== ".well-known") hidden.push(file);
    if (entry.isDirectory()) await findHidden(file);
  }
};
await findHidden(root);
assert.deepEqual(hidden, [], "Unexpected hidden files in dist.");
const securityTxt = await readFile(path.join(root, ".well-known/security.txt"), "utf8");
const expires = new Date(securityTxt.match(/^Expires: (.+)$/m)?.[1] ?? "");
assert(/^Contact: /m.test(securityTxt), "security.txt needs a Contact field.");
assert(expires > new Date(Date.now() + 30 * 864e5), "security.txt expires within 30 days; renew it.");
// German pages: same structure as the English source, in the right language.
for (const route of ["", "resume/", "about/"]) {
  const german = pages.get(path.join(root, "de", route, "index.html"));
  const english = pages.get(path.join(root, route, "index.html"));
  assert(german, `Missing German page /de/${route}`);
  assert(german.includes('<html lang="de"'), `/de/${route} must declare lang="de"`);
  assert(german.includes(`<link rel="canonical" href="https://tzheng.dev/de/${route}"`), `/de/${route} has the wrong canonical URL`);
  for (const page of [english, german])
    assert(page.includes(`hreflang="de" href="https://tzheng.dev/de/${route}"`) && page.includes(`hreflang="en" href="https://tzheng.dev/${route}"`), `/${route} is missing hreflang links`);
  const count = (html, tag) => (html.match(new RegExp(`<${tag}[\\s>]`, "g")) ?? []).length;
  for (const tag of ["section", "h2", "h3", "img", "a", "li"]) {
    const removed = route === "about/" ? { section: 1, h2: 1, a: 1 }[tag] ?? 0 : 0;
    assert.equal(count(german, tag), count(english, tag) - removed, `/de/${route} changed the number of <${tag}> elements`);
  }
}
const sitemapIndex = await readFile(
  path.join(root, "sitemap-index.xml"),
  "utf8",
);
assert.equal(
  await readFile(path.join(root, "sitemap.xml"), "utf8"),
  sitemapIndex,
  "Legacy sitemap must use the same generated index.",
);
const sitemapUrls = new Set();
for (const file of (await readdir(root)).filter((name) =>
  /^sitemap-\d+\.xml$/.test(name),
)) {
  const xml = await readFile(path.join(root, file), "utf8");
  for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const url = new URL(decode(match[1]));
    assert.equal(url.origin, "https://tzheng.dev");
    assert(
      await resolveFile(url),
      `Sitemap references a missing route: ${url}`,
    );
    assert(!sitemapUrls.has(url.pathname), `Duplicate sitemap route: ${url}`);
    sitemapUrls.add(url.pathname);
  }
}
for (const [file, html] of pages) {
  if (!html.includes("<main") || path.basename(file) === "404.html") continue;
  const route =
    `/${path.relative(root, file).replaceAll(path.sep, "/")}`.replace(
      /index\.html$/,
      "",
    );
  assert(sitemapUrls.has(route), `Page missing from sitemap: ${route}`);
}
assert(!sitemapUrls.has("/404/"), "Do not index the error page.");
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(
  `Checked ${pages.size} HTML files: internal links, anchors, landmarks, metadata, sitemap and contribution records.`,
);
