const { createReadStream } = require("node:fs");
const { createServer } = require("node:http");
const { extname, resolve, sep } = require("node:path");

const root = resolve(__dirname, "../..");
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".svg": "image/svg+xml"
};

createServer((request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
  } catch {
    response.writeHead(400).end("Bad request");
    return;
  }

  const relativePath = pathname === "/" ? "index.html" : pathname.slice(1);
  const file = resolve(root, relativePath);
  if (!file.startsWith(`${root}${sep}`)) {
    response.writeHead(403).end("Forbidden");
    return;
  }

  const stream = createReadStream(file);
  stream.on("error", () => {
    if (!response.headersSent) {
      response.writeHead(404);
    }
    response.end("Not found");
  });
  response.setHeader("Content-Type", contentTypes[extname(file)] || "application/octet-stream");
  stream.pipe(response);
}).listen(4173, "127.0.0.1");
