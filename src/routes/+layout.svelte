<script lang="ts">
  import {Language} from '$lib/language.svelte';
  import {setContext,onMount} from 'svelte';
  import {Deck} from '$lib/music.svelte';
  import {dev} from '$app/environment';
  import {page} from '$app/state';
  import Offline from '$lib/components/Offline.svelte';
  const fallback=$derived('offlineCover' in page.data);
  let disconnected=$state(false);
  let ready=$state(false);
  let skipEntrance=$state(false);
  onMount(()=>{
    const lost=()=>{skipEntrance=deck.entered;disconnected=true};
    disconnected=!navigator.onLine;
    ready=true;
    window.addEventListener('offline',lost);
    return ()=>window.removeEventListener('offline',lost);
  });
  import Entrance from '$lib/components/Entrance.svelte';
  import { base } from "$app/paths";
  import site from "$lib/data/site.json";
  import { projects, writing } from "$lib/catalog";
  let {children}=$props();
  const lang=setContext('language',new Language());
  onMount(()=>lang.restore());
  const deck=setContext('mixtape',new Deck());
</script>
{@render children()}
{#if ready && !fallback}
  {#if disconnected}
    <Offline resume={()=>disconnected=false}/>
  {:else if !skipEntrance}
    <Entrance />
  {/if}
{/if}
<svelte:head>
  {#if !fallback}<link rel="preload" fetchpriority="high" as="image" href={base+(dev?"/images/cover.webp":"/images/issue.webp")}/>{/if}
  <link rel="alternate" type="text/plain" title="Parth Sidhu" href={site.home+'llms.txt'} />
  <link rel="alternate" type="text/plain" title="Parth Sidhu · CV" href={site.home+'llms-full.txt'} />
</svelte:head>
{#if !fallback}
<details class="directory" lang={lang.tag} dir={lang.info.rtl ? 'rtl' : 'ltr'}>
  <summary>{lang.words.nav_home} / {lang.words.nav_projects} + {lang.words.nav_poems_articles}</summary>
  <div>
    <section>
      <a href={base+'/#projects'}>{lang.words.nav_projects}</a>
      {#each projects as p}
        <a href={base+'/read/'+p.id+'/'}>{lang.words['project_'+p.id+'_title'] || p.title}</a>
      {/each}
    </section>
    <section>
      <a href={base+'/writing/'}>{lang.words.nav_poems_articles}</a>
      {#each writing as w}
        <a lang={w.lang} dir="auto" href={base+'/read/'+w.id+'/'}>{w.title}</a>
      {/each}
      <hr />
      <a href={base+'/'}>{lang.words.nav_home}</a>
      <a href={base+'/credits/'}>{lang.words.credits_privacy}</a>
    </section>
  </div>
</details>
{/if}
<style>
  .directory{max-width:1440px;margin:auto;padding:1rem 5% 3rem;color:var(--ink)}
  summary{cursor:pointer;font:700 1.1rem var(--sans);padding:.7rem;background:#ffd43a;border:2px solid;box-shadow:3px 3px var(--ink);width:fit-content}
  summary::marker,a:hover{color:var(--red)}
  .directory div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));gap:2rem;padding-top:1rem}
  a{display:block;padding:.5rem 0;color:inherit;overflow-wrap:anywhere}
  section a:first-child{font:1.35rem var(--display);color:var(--red)}
</style>
