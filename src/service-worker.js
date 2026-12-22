/// <reference lib="webworker" />
import {base, build, version} from '$service-worker';

const worker = /** @type {ServiceWorkerGlobalScope} */ (/** @type {unknown} */ (self));
const prefix = 'almanac-' + base + '-';
const cacheName = prefix + version;
const home = base + '/';
const assets = new Set(build.filter(path => /\.(js|css|woff2)$/.test(path)));
worker.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([home, ...assets, home+'mark.svg', home+'almanac.svg',
      home+'web.svg', home+'spider.svg', home+'images/cover.webp']);
  })());
});
worker.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if ((name.startsWith(prefix) && name !== cacheName) || name === 'parth-v1')
        await caches.delete(name);
    }
    await worker.clients.claim();
  })());
});
worker.addEventListener('fetch', event => {
  const req=event.request;
  const url=new URL(req.url);
  if(req.method!=='GET' || url.origin!==location.origin || !url.pathname.startsWith(home))return;
  const navigation=req.mode==='navigate';
  if(!navigation && !assets.has(url.pathname) && req.destination!=='image')return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    if(assets.has(url.pathname)){
      const match=await cache.match(req);
      if(match)return match;
    }
    try{
      const response=await fetch(req);
      if(response.ok && !response.redirected && response.status===200 && !url.search)
        await cache.put(req,response.clone()).catch(()=>{});
      return response;
    }catch{
      return (await cache.match(req,{ignoreSearch:true})) ||
        (navigation && await cache.match(home)) || Response.error();
    }
  })());
});
