import { readFileSync,writeFileSync,readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { setTimeout as wait } from 'node:timers/promises';
import { isDeepStrictEqual } from 'node:util';

const home = 'https://parth-sidhu-4.github.io/Parth-Sidhu-4/';
const file = readdirSync('static').find(s => /^[a-f0-9]{32}\.txt$/.test(s));
const key = file.slice(0,-4);
const manifest = 'indexnow-pages.json';
const valid = u => u.startsWith(home) && new URL(u).href === u && /^([a-z0-9_-]+\/)*$/i.test(u.slice(home.length));
async function get(path) {
  return fetch(home + path + '?v=' + Date.now(), { signal: AbortSignal.timeout(12000) });
}
if (process.argv[2] === 'prepare') {
  const pages = {};
  for (const [,url] of readFileSync('build/sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    if (!valid(url)) throw Error('Unexpected sitemap URL: '+url);
    const html = readFileSync('build/'+url.slice(home.length)+'index.html','utf8')
      .replace(/<script(?! type="application\/ld\+json")[^>]*>[\s\S]*?<\/script>|<link [^>]*_app\/immutable[^>]*>/g,'')
      .replace(/svelte-[a-z0-9]+|data-svelte-h="[^"]+"/g,'');
    pages[url] = createHash('sha256').update(html).digest('hex');
  }
  if (!pages[home]) throw Error('Missing portfolio homepage');
  writeFileSync('build/'+manifest,JSON.stringify(pages));
  let previous = null;
  try {
    const r = await get(manifest);
    if (r.ok) previous = await r.json();
    else if (r.status === 404) previous = {};
  } catch (e) { console.warn(e.message); }
  writeFileSync('indexnow-plan.json',JSON.stringify({pages,previous}));
} else if (process.argv[2] === 'send') {
  const {pages,previous} = JSON.parse(readFileSync('indexnow-plan.json'));
  if (!previous) throw Error('Could not read previous deployment');
  const urlList = [...new Set([...Object.keys(pages),...Object.keys(previous)])]
    .filter(u => valid(u) && pages[u] !== previous[u]);
  if (!urlList.length) console.log('No page changes');
  else {
    for (let i=0; i<6; i++) {
      try {
        if ((await (await get(file)).text()).trim() === key &&
            isDeepStrictEqual(await (await get(manifest)).json(),pages)) break;
        throw Error('Waiting for published files');
      } catch(e) { if(i===5) throw e; await wait(10000); }
    }
    const result = await fetch('https://api.indexnow.org/indexnow',{
      method:'POST', headers:{'Content-Type':'application/json; charset=utf-8'},
      body:JSON.stringify({host:new URL(home).host,key,keyLocation:home+file,urlList}),
      signal:AbortSignal.timeout(20000)
    });
    console.log('IndexNow HTTP',result.status,'URLs:',urlList.length);
    if (![200,202].includes(result.status)) throw Error('IndexNow rejected submission');
  }
}
