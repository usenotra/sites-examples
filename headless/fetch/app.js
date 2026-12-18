const SITE = "https://halyard-headless.notra.site";
const KEY = "npk_replace_me"; // Publishable: it only reads what's already public on the site.
const API = `${SITE}/_notra/api/v1`;
const app = document.querySelector("#app");

// Keep each response with its ETag and revalidate with If-None-Match, so an unchanged
// page costs a bodyless 304. If a request fails, show the last copy instead.
async function get(path) {
  const kept = JSON.parse(localStorage.getItem(API + path) ?? "null");
  try {
    const response = await fetch(API + path, { headers: { Authorization: `Bearer ${KEY}`, ...(kept && { "If-None-Match": kept.etag }) } });
    if (response.status === 304) return kept.body;
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`The content API answered ${response.status}`);
    const body = await response.json();
    localStorage.setItem(API + path, JSON.stringify({ etag: response.headers.get("ETag"), body }));
    return body;
  } catch (error) {
    if (kept) return kept.body;
    throw error;
  }
}

const esc = (text) => String(text ?? "").replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
const day = (date) => new Date(date).toLocaleDateString("en", { dateStyle: "long", timeZone: "UTC" });
// Entry URLs are on your frontend address. Link to the path so this page handles them.
const path = (url) => new URL(url).pathname;

async function render() {
  const [area = "blog", ...rest] = location.pathname.split("/").filter(Boolean);
  const slug = rest.map(encodeURIComponent).join("/");
  const canonical = document.querySelector("link[rel=canonical]");
  document.querySelectorAll("nav a").forEach((link) => link.toggleAttribute("aria-current", link.pathname === `/${area}`));
  if (!["blog", "changelog"].includes(area)) return void (app.innerHTML = `<h1>Not found</h1>`);
  if (slug) {
    const entry = (await get(`/${area}/entries/${slug}`))?.entry;
    if (!entry) return void (app.innerHTML = `<h1>Not found</h1><p><a href="/${area}">Back</a></p>`);
    document.title = entry.seo.title;
    canonical.href = entry.seo.canonicalUrl;
    app.innerHTML = `<article><a class="back" href="/${area}">← Back</a><p class="meta">${day(entry.publishedAt)}${entry.version ? ` · ${esc(entry.version)}` : ""} · ${entry.readingTimeMinutes} min read</p>
      <h1>${esc(entry.title)}</h1><p class="byline">${entry.authors.map((author) => esc(author.name)).join(", ")}</p>
      ${entry.image ? `<img class="cover" src="${esc(entry.image.url)}" alt="${esc(entry.image.alt)}">` : ""}<div class="prose">${entry.html}</div></article>`;
    return;
  }
  const page = Number(new URLSearchParams(location.search).get("page")) || 1;
  const { entries, pagination } = await get(`/${area}/entries?page=${page}&limit=10`);
  document.title = area === "blog" ? "Halyard · Blog" : "Halyard · Changelog";
  canonical.href = `${location.origin}/${area}`;
  app.innerHTML = `<h1>${area === "blog" ? "From the chart table" : "What's new"}</h1><ul class="list">${entries.map((entry) => `<li><a href="${path(entry.url)}">
      <span class="meta">${day(entry.publishedAt)}${entry.version ? ` · ${esc(entry.version)}` : ""}</span><strong>${esc(entry.title)}</strong><span>${esc(entry.excerpt)}</span></a></li>`).join("")}</ul>
    ${pagination.nextPage ? `<a class="more" href="/${area}?page=${pagination.nextPage}">Older →</a>` : ""}`;
}

const show = () =>
  render().catch((error) => (app.innerHTML = `<h1>Couldn't load this page</h1><p>${esc(error.message)}</p><button onclick="location.reload()">Try again</button>`));

document.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || link.origin !== location.origin || link.hash || event.metaKey || event.ctrlKey) return;
  event.preventDefault();
  history.pushState(null, "", link.href);
  show().then(() => scrollTo(0, 0));
});
addEventListener("popstate", show);
show();
