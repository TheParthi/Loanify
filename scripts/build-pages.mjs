// Builds the static demo for GitHub Pages and copies it into docs/.
// Only the pages the demo links to are published; docs/blueprint.md is left alone.
import { execSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, rmSync, writeFileSync } from 'node:fs';

const PUBLISH = [
  '_next', 'index.html', 'index.txt', '404.html', '404', 'favicon.ico', 'logo.png', 'pdf.worker.min.mjs',
  'loans', 'eligibility', 'result', 'upload', 'chat', 'about', 'contact', 'login', 'dashboard',
];
const KEEP = ['blueprint.md'];

// The PDF reader runs in its own worker file, served next to the pages.
cpSync('node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs', 'public/pdf.worker.min.mjs');

execSync('npx next build', {
  stdio: 'inherit',
  env: { ...process.env, NODE_ENV: 'production', NEXT_PUBLIC_BASE_PATH: '/Loanify', NEXT_TELEMETRY_DISABLED: '1' },
});

for (const name of readdirSync('docs')) {
  if (!KEEP.includes(name)) rmSync(`docs/${name}`, { recursive: true, force: true });
}
for (const name of PUBLISH) {
  if (existsSync(`out/${name}`)) cpSync(`out/${name}`, `docs/${name}`, { recursive: true });
}
// Of the dashboards, only the admin one is part of the demo.
for (const name of readdirSync('docs/dashboard')) {
  if (name !== 'admin') rmSync(`docs/dashboard/${name}`, { recursive: true, force: true });
}
// Leave out the code of pages that are not published.
const chunks = 'docs/_next/static/chunks/app';
for (const name of ['admin', 'test-pdf', 'forgot-password']) rmSync(`${chunks}/${name}`, { recursive: true, force: true });
for (const name of readdirSync(`${chunks}/dashboard`)) {
  if (name !== 'admin') rmSync(`${chunks}/dashboard/${name}`, { recursive: true, force: true });
}
writeFileSync('docs/.nojekyll', '');
console.log('Demo written to docs/');
