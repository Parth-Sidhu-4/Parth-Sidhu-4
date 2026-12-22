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
