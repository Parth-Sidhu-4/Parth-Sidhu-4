// Preserve links from the first edition, including ?id= links shared with readers.
import { writeFileSync } from 'node:fs';
const redirect = (name, expression) =>
  writeFileSync(
    'build/' + name + '.html',
    '<!doctype html><html lang="en"><meta charset="utf-8"><title>Parth’s Almanac</title><script>location.replace(' +
      expression +
      ')</script><a href="./writing/">Poems &amp; Articles</a></html>',
  );
redirect('poems-articles', '"./writing/"');
redirect(
  'poem-article-detail',
  '"./writing/?file="+encodeURIComponent(new URLSearchParams(location.search).get("id")||"")',
);
writeFileSync('build/.nojekyll', '');
import { mkdirSync, readFileSync } from 'node:fs';
function alias(path, target) {
  const dir = 'build/' + path;
  mkdirSync(dir, { recursive: true });
  const dest = '../'.repeat(path.split('/').length) + target;
  writeFileSync(
    dir + '/index.html',
    '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=' +
      dest +
      '"><a href="' +
      dest +
      '">Parth’s Almanac</a>',
  );
}
for (const id of ['projects', 'experience', 'contact']) alias(id, '#' + id);
alias('resume', '?file=resume');
for (const section of ['projects', 'writing']) {
  for (const { id } of JSON.parse(readFileSync('src/lib/data/' + section + '.json', 'utf8')))
    alias(section + '/' + id, (section === 'writing' ? 'writing/' : '') + '?file=' + id);
}

// Include the prerendered, shareable editions of each dialog.
const { home } = JSON.parse(readFileSync('src/lib/data/site.json', 'utf8'));
const urls = [home, home + 'writing/', home + 'credits/'];
for (const section of ['projects', 'writing']) {
  for (const {id} of JSON.parse(readFileSync('src/lib/data/' + section + '.json', 'utf8')))
    urls.push(home + 'read/' + id + '/');
}
writeFileSync('build/sitemap.xml', [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(url => '  <url><loc>' + url + '</loc></url>'),
  '</urlset>',
  ''
].join('\n'));
await import('./profiles.mjs');
await import('./optimize.mjs');
await import('./missing.mjs');
await import('./priority.mjs');
