#!/usr/bin/env node
/** Serves site/ the way GitHub Pages does: an address without a file gets 404.html with status 404. */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..', 'site');
const port = Number(process.env.PORT ?? 8091);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain' };

createServer((req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost');
  let file = path.join(root, pathname);
  if (file.endsWith(path.sep)) file = path.join(file, 'index.html');
  const found = file.startsWith(root + path.sep) && existsSync(file) && statSync(file).isFile();
  if (!found) file = path.join(root, '404.html');
  res.writeHead(found ? 200 : 404, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
  res.end(readFileSync(file));
}).listen(port, process.env.HOST ?? '127.0.0.1', () => console.log(`open: http://localhost:${port}/courses/toan-6/`));
