<script lang="ts">
  import { language } from '$lib/language.svelte';
  const lang = language();
  import site from '$lib/data/site.json';
  import { person } from '$lib/person';

  let { writing, detail }: { writing: boolean; detail: string } = $props();
  const canonical = $derived(writing ? site.home + 'writing/' : site.home);
  const title = $derived(writing ? (lang.code === 'en' ? site.writingTitle : site.name + ' | ' + lang.words.nav_poems_articles) : site.title);
  const description = $derived(writing ? site.writingDescription : site.description);
  const customPreview = (site as {preview?: string}).preview;
  const preview = new URL(customPreview?.slice(1) || 'images/almanac-share.png',site.home).href;
  const schema = $derived({
    '@context': 'https://schema.org',
    '@type': writing ? 'CollectionPage' : 'ProfilePage',
    url: canonical,
    name: title,
    description,
    ...(writing ? { author: person } : { mainEntity: person })
  });
</script>

<svelte:head>
  <title>{detail ? detail + ' | ' + site.name : title}</title>
  <link rel="canonical" href={canonical} />
  <meta name="author" content={site.name} />
  <meta name="description" content={description} />
  <meta property="og:site_name" content="Parth’s Almanac" />
  <meta property="og:title" content={title} />
  <meta property="og:type" content={writing ? 'website' : 'profile'} />
  <meta property="og:url" content={canonical} />
  <meta property="og:description" content={description} />
  <meta property="og:image" content={preview} />
  {#if !customPreview}
  <meta property="og:image:type" content="image/png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  {/if}
  <meta property="og:image:alt" content="Parth’s Almanac" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content={preview} />
  <meta name="twitter:image:alt" content="Parth’s Almanac" />
  {@html '<script type="application/ld+json">' + JSON.stringify(schema).replaceAll('<', '\\u003c') + '</script>'}
</svelte:head>
