#!/usr/bin/env node
/**
 * Checks site/ before it is published (CI runs it too):
 * - apple-app-site-association is valid JSON, names the app and covers /courses/<id>/;
 * - every file a page loads from this site exists;
 * - when mobile-shell sits next to this folder, its prod build opens the links of this host, and
 *   its app id is the one named here.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..', 'site');
const read = (rel) => readFileSync(path.join(root, rel), 'utf8');
const problems = [];

const host = read('CNAME').trim();
let appIds = [];
try {
  const { details } = JSON.parse(read('.well-known/apple-app-site-association')).applinks;
  appIds = details.flatMap((d) => d.appIDs);
  if (!appIds.length || !appIds.every((id) => /^[A-Z0-9]{10}\.[\w.-]+$/.test(id))) problems.push('apple-app-site-association: appIDs must be <Team ID>.<bundle id>');
  if (!details.some((d) => d.components.some((c) => c['/'] === '/courses/?*'))) problems.push('apple-app-site-association: /courses/?* is missing');
} catch (error) {
  problems.push(`apple-app-site-association: ${error.message}`);
}

for (const page of ['index.html', '404.html', 'assets/open.css']) {
  for (const [, url] of read(page).matchAll(/(?:\s(?:href|src)=|url\()"(\/[^"]*)"/g)) {
    if (!existsSync(path.join(root, url))) problems.push(`${page}: ${url} does not exist`);
  }
}

const shell = path.resolve(root, '..', '..', 'mobile-shell', 'config', 'config-prod.yaml');
if (existsSync(shell)) {
  const yaml = readFileSync(shell, 'utf8');
  if (!/^\s*linkHosts:\s*\[(.*)\]/m.exec(yaml)?.[1].split(',').map((h) => h.trim()).includes(host)) problems.push(`mobile-shell config-prod.yaml: app.linkHosts does not list ${host}`);
  const bundle = /^\s*bundleIdentifier:\s*(\S+)/m.exec(yaml)?.[1];
  if (bundle && !appIds.some((id) => id.slice(11) === bundle)) problems.push(`apple-app-site-association: does not name ${bundle}`);
}

if (problems.length) {
  console.error(`check: ${problems.length} problem(s)\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`check: ${host} opens ${appIds.join(', ')}: all good`);
