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
    await cache.addAll([home+'offline/', ...[1218,1610,928,65,616].map(id=>home+'earth-'+id+'.svg'), ...assets, home+'mark.svg', home+'almanac.svg',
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
  if(url.pathname===home+'mark.svg' && url.searchParams.has('connection'))return;
  const navigation=req.mode==='navigate';
  if(!navigation && !assets.has(url.pathname) && req.destination!=='image')return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    if(assets.has(url.pathname) || url.pathname.match(/earth-(1218|1610|928|65|616)\.svg$/)){
      const match=await cache.match(req);
      if(match)return match;
    }
    try{
      // An HTTP-cached homepage can otherwise mask a failed navigation.
      const response=navigation ? await fetch(req,{cache:'no-store'}) : await fetch(req);
      if(!navigation && response.ok && !response.redirected && response.status===200 && !url.search)
        await cache.put(req,response.clone()).catch(()=>{});
      return response;
    }catch{
      if(navigation)return (await cache.match(home+'offline/')) || Response.error();
      return (await cache.match(req,{ignoreSearch:true})) || Response.error();
    }
  })());
});
