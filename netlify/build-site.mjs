import { cp, mkdir, readdir, rm, stat, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputRoot = path.join(projectRoot, 'dist');
const publicFiles = ['index.html', 'dev.html', 'styles.css', 'script.js'];

await rm(outputRoot, { recursive: true, force: true });
await mkdir(outputRoot, { recursive: true });

for (const name of publicFiles) {
  const source = path.join(projectRoot, name);
  const info = await stat(source);
  if (!info.isFile()) throw new Error(`Required public file is missing: ${name}`);
  const target = path.join(outputRoot, name);
  if (name === 'dev.html') {
    let html = await readFile(source, 'utf8');
    const withoutAdminToggle = html.replace(/^[ \t]*<button class="repos-admin-toggle"[^>]*>[\s\S]*?<\/button>\r?\n/m, '');
    if (withoutAdminToggle === html) throw new Error('Could not find the repository admin toggle to disable for deployment.');
    const adminStart = withoutAdminToggle.indexOf('<div class="repos-admin-panel hidden" id="reposAdminPanel">');
    const publicFeedStart = withoutAdminToggle.indexOf('<div class="repos-categories" id="reposCategories">', adminStart);
    if (adminStart < 0 || publicFeedStart < 0) throw new Error('Could not isolate the repository editor block for deployment.');
    html = withoutAdminToggle.slice(0, adminStart) + withoutAdminToggle.slice(publicFeedStart);
    if (html.includes('reposAdminPanel') || html.includes('reposAdminToggle')) {
      throw new Error('Repository editing controls remain in the deployment page.');
    }
    await writeFile(target, html, 'utf8');
  } else {
    await cp(source, target);
  }
}

async function copyAssets(sourceDir, targetDir) {
  await mkdir(targetDir, { recursive: true });
  for (const entry of await readdir(sourceDir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.isSymbolicLink()) continue;
    const source = path.join(sourceDir, entry.name);
    const target = path.join(targetDir, entry.name);
    if (entry.isDirectory()) {
      await copyAssets(source, target);
    } else if (entry.isFile()) {
      await cp(source, target);
    }
  }
}

const assetsDir = path.join(projectRoot, 'assets');
await copyAssets(assetsDir, path.join(outputRoot, 'assets'));

const routesConfig = { version: 1, include: ['/api/*'], exclude: [] };
await writeFile(path.join(outputRoot, '_routes.json'), `${JSON.stringify(routesConfig, null, 2)}\n`, 'utf8');
await writeFile(path.join(outputRoot, '_headers'), [
  '/*',
  '  X-Content-Type-Options: nosniff',
  '  X-Frame-Options: DENY',
  '  Referrer-Policy: strict-origin-when-cross-origin',
  '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
  '',
].join('\n'), 'utf8');

console.log(`Prepared ${publicFiles.length} pages/scripts and public assets in dist/`);
