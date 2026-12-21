<script lang="ts">
  import { browser } from '$app/environment';
  import '../../style.css';
  import { onMount } from 'svelte';
  import {
    goto,
    afterNavigate,
    pushState,
    replaceState,
  } from '$app/navigation';
  import type { PageData } from './$types';
  let { data }: { data: PageData } = $props();
  import { base } from '$app/paths';
  import {
    ArrowUpRight,
    ArrowUp,
    ChevronDown,
    Globe,
    Menu,
    X,
    BriefcaseBusiness,
    BookOpen,
    Mail,
  } from '@lucide/svelte';
  import {
    nav,
    en,
    languages,
    loadLocale,
    writing,
    projects,
    socials,
    email,
    type Dictionary,
  } from '$lib/catalog';
  import SearchHead from '$lib/components/SearchHead.svelte';
  import Mixtape from '$lib/components/Mixtape.svelte';
  import Cover from '$lib/components/Cover.svelte';
  import Archive from '$lib/components/Archive.svelte';
  import Trail from '$lib/components/Trail.svelte';
  import SkillWeb from '$lib/components/SkillWeb.svelte';
  import { page } from '$app/state';
  import Reader from '$lib/components/Reader.svelte';
  let locale = $state('en');
  let t = $state<Dictionary>(en);
  let selected = $state('');
  function readFileQuery() {
    selected = new URL(location.href).searchParams.get('file') || '';
  }
  const valid = $derived(
    selected === 'resume' ||
      [...projects, ...writing].some((p) => p.id === selected),
  );
  let scrolled = $state(false);
  let dialog = $state<HTMLDialogElement>();
  function open(id: string) {
    const u = new URL(location.href);
    u.searchParams.set('file', id);
    pushState(u, { almanac: true });
    selected = id;
  }
  function close() {
    if (page.state.almanac) {
      history.back();
      return;
    }
    const u = new URL(location.href);
    u.searchParams.delete('file');
    replaceState(u, {});
    selected = '';
  }
  $effect(() => {
    if (valid && dialog) {
      const target = dialog;
      target.showModal();
      return () => target.close();
    }
  });

  let menu = $state(false);
  const active = $derived(data.section);
  const href = (id: string) =>
    base + '/' + (id === 'writing' ? 'writing/' : '#' + id);
  let error = $state(false);
  let pending = 0;
  async function switchLanguage(code: string) {
    const lang = languages.find((l) => l.code === code);
    if (!lang) return;
    const request = ++pending;
    try {
      const words = await loadLocale(code);
      if (request !== pending) return;
      t = words;
      locale = code;
      error = false;
      document.documentElement.lang = code === 'bj' ? 'bho' : code;
      document.documentElement.dir = lang.rtl ? 'rtl' : 'ltr';
      try {
        localStorage.setItem('portfolioLanguage', code);
      } catch {}
    } catch {
      error = true;
    }
  }
  afterNavigate(() => {
    readFileQuery();
    menu = false;
  });
  const pageTitle = $derived(
    selected === 'resume'
      ? t.resume
      : (writing.find((w) => w.id === selected)?.title ??
          projects.find((p) => p.id === selected)?.title ??
          (active === 'index'
            ? 'Parth Sidhu'
            : t[nav.find(([key]) => key === active)?.[1] || 'nav_home'])),
  );
  onMount(() => {
    try {
      const code = localStorage.getItem('portfolioLanguage');
      if (code) void switchLanguage(code);
    } catch {}
    const id = new URL(location.href).searchParams.get('file');
    if (id && writing.some((w) => w.id === id) && active !== 'writing')
      void goto(href('writing') + '?file=' + id, { replaceState: true });
  });
</script>

<SearchHead writing={active === 'writing'} detail={valid ? pageTitle : ''} />
<svelte:window
  onpopstate={readFileQuery}
  onscroll={() => (scrolled = window.scrollY > 450)}
  onkeydown={(e) => {
    if (e.key === 'Escape') menu = false;
  }}
  onpointerdown={(e) => {
    if (!(e.target as Element)?.closest('header')) menu = false;
  }}
/>
<div
  class={['site', { translated: locale !== 'en' }]}
  id="index"
  style:--web={'url("' + base + '/web.svg")'}
  style:--spider={'url("' + base + '/spider.svg")'}
>
  <header>
    <a
      class="brand"
      href={href('index')}
      dir="ltr"
      onclick={() => (menu = false)}
    >
      <img src={base + '/mark.svg'} width="60" height="60" alt="" />
      <span>
        <img
          class="wordmark"
          src={base + '/almanac.svg'}
          alt="Parth’s Almanac"
        />
      </span>
    </a>
    <nav id="navigation" class={{ menu }} aria-label="Main">
      {#each nav as [id, key]}
        <a
          href={href(id)}
          aria-current={((browser && page.url.hash.slice(1)) || active) === id
            ? 'page'
            : undefined}
          onclick={() => (menu = false)}
        >
          {t[key]}
        </a>
      {/each}
    </nav>
    <label class="language">
      <Globe strokeWidth={1.6} /><span>{locale}</span><ChevronDown />
      <select
        aria-label="Language"
        value={locale}
        onchange={(e) => {
          menu = false;
          void switchLanguage(e.currentTarget.value);
        }}
      >
        {#each languages as language}
          <option
            value={language.code}
            lang={language.code}
            dir={language.rtl ? 'rtl' : 'ltr'}
          >
            {language.name}
          </option>
        {/each}
      </select>
    </label>
    <button
      class="menuToggle"
      aria-label="Menu"
      aria-controls="navigation"
      aria-expanded={menu}
      onclick={() => (menu = !menu)}
    >
      {#if menu}<X />{:else}<Menu />{/if}
    </button>
  </header>
  {#if error}<p role="alert">
      Unable to load this language. Please try again.
    </p>{/if}
  <main>
    {#if active === 'writing'}
      <section class="block" id="writing">
        <div class="heading"><h1 class="writing-title"><BookOpen />{t.nav_poems_articles}</h1></div>
        <div class="writing">
          {#each writing as entry}
            <a
              class="piece"
              lang={entry.lang}
              dir="ltr"
              href={href('writing') + '?file=' + entry.id}
              onclick={(e) => {
                e.preventDefault();
                open(entry.id);
              }}
            >
              <span class="byline">
                {entry.lang === 'hi' ? 'लेख' : entry.type} / {entry.lang}
                <ArrowUpRight />
              </span>
              <strong>{entry.title}</strong><span>{entry.abstract}</span>
            </a>
          {/each}
        </div>
      </section>
    {:else}
      <Cover {t} {locale} {open} />
      <Archive {t} {locale} {open} />
      <Trail {t} />
      <SkillWeb {t} {locale} {open} />
      <Mixtape />
      <section class="block" id="contact">
        <div class="heading">
          <h2><Mail />{t.nav_connect}</h2>
          <a class="line-link" href={href('index')}>{t.nav_home}<ArrowUp /></a>
        </div>
        <div class="contact">
          <div dir="ltr">
            <a class="email" href={'mailto:' + email}>
              <Mail />{email}
              <ArrowUpRight />
            </a>
            <div class="socials">
              {#each socials.filter((s) => s.name !== 'Email') as link}
                <a href={link.url} target="_blank" rel="noreferrer">
                  <img
                    src={base + link.icon}
                    alt=""
                  />{link.name}
                </a>
              {/each}
            </div>
          </div>
        </div>
      </section>
    {/if}
  </main>
  {#if scrolled}<a
      class="lift"
      href={active === 'writing' ? '#writing' : '#index'}
      aria-label="Back to top"
    >
      <img src={base + '/spider.svg'} alt="" />
    </a>{/if}
  <footer dir="ltr">
    <span>© Parth Sidhu</span><a href={base+'/credits/'}>Credits &amp; privacy</a><span>
      Parth’s Almanac
    </span>
  </footer>
</div>

{#if valid}
  <dialog
    bind:this={dialog}
    aria-label={pageTitle}
    oncancel={(e) => {
      e.preventDefault();
      close();
    }}
    onpointerdown={(e) => {
      if (e.target === dialog) close();
    }}
  >
    <Reader id={selected} {t} {close} />
  </dialog>
{/if}
