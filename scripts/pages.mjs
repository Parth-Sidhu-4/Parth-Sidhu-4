import './issue.mjs';
import { readFileSync } from 'node:fs';
import { build } from 'vite';

const { home } = JSON.parse(readFileSync('src/lib/data/site.json', 'utf8'));
process.env.BASE_PATH = new URL(home).pathname.replace(/\/$/, '');
await build();
await import('./legacy.mjs');
