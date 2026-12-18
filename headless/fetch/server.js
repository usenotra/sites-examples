// Serves the page for every /blog and /changelog path, so entry URLs on your
// frontend address open here, and the static files next to it.
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join } from "node:path";

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
const files = new Set(["/app.js", "/style.css", "/prose.css", "/logo.svg"]);
const port = Number(process.env.PORT ?? 8080);

createServer(async (request, response) => {
  const { pathname } = new URL(request.url ?? "/", "http://localhost");
  if (pathname === "/") {
    response.writeHead(308, { Location: "/blog" }).end();
    return;
  }
  const page = /^\/(blog|changelog)(\/|$)/.test(pathname);
  if (!page && !files.has(pathname)) {
    response.writeHead(404).end("Not found");
    return;
  }
  const file = page ? "index.html" : pathname.slice(1);
  response.writeHead(200, { "Content-Type": `${types[extname(file)]}; charset=utf-8` });
  response.end(await readFile(join(import.meta.dirname, file)));
}).listen(port, process.env.HOST ?? "127.0.0.1", () => console.log(`http://localhost:${port}/blog`));
