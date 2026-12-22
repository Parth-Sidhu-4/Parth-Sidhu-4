<script lang="ts">
  import '../../../style.css';
  import { goto } from '$app/navigation';
  import { base } from '$app/paths';
  import { language } from '$lib/language.svelte';
  import { projects, writing, en } from '$lib/catalog';
  import site from '$lib/data/site.json';
  import Reader from '$lib/components/Reader.svelte';
  import type { PageData } from './$types';
  let { data }: { data: PageData } = $props();
  const lang = language();
  const item = $derived(writing.find(w => w.id === data.id));
  const project = $derived(projects.find(p => p.id === data.id));
  const title = $derived(item?.title ?? (en as Record<string,string>)['project_'+data.id+'_title'] ?? project?.title ?? site.name);
  const description = $derived(item?.abstract || (en as Record<string,string>)['project_'+data.id+'_desc'] || site.description);
  const url = $derived(site.home+'read/'+data.id+'/');
  const parent = $derived(base + (item ? '/writing/' : '/#projects'));
  const schema = $derived({
    '@context':'https://schema.org',
    '@type':item?.type === 'article' ? 'Article' : 'CreativeWork',
    name:title, headline:title, description, url, inLanguage:item?.lang || 'en',
    author:{'@type':'Person','@id':site.home+'#parth-sidhu',name:site.name,url:site.home},
    ...(project ? {keywords:project.tools, about:project.category} : {})
  });
</script>
<svelte:head>
  <title>{title} | {site.name}</title>
  <link rel="canonical" href={url}/>
  <meta name="description" content={description}/>
  <meta name="author" content={site.name}/>
  <meta property="og:title" content={title}/>
  <meta property="og:url" content={url}/>
  <meta property="og:description" content={description}/>
  <meta property="og:image" content={new URL((site as {preview?:string}).preview?.slice(1) || 'images/almanac-share.png',site.home).href}/>
  {@html '<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>'}
</svelte:head>
<main>
  <a href={parent}>← {site.name} / {item ? lang.words.nav_poems_articles : lang.words.nav_projects}</a>
  <Reader id={data.id} t={lang.words} close={() => void goto(parent)} />
</main>
<style>
  main{max-width:920px;margin:2rem auto;padding:0 4%;overflow-wrap:anywhere}
  a{display:block;padding:1rem 0;border-top:5px solid var(--ink);font:1.35rem var(--display);color:var(--red)}
</style>
