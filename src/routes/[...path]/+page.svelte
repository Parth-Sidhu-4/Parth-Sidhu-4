<script lang="ts">
  import Install from '$lib/components/Install.svelte';
  import { deck } from '$lib/music.svelte';
  const soundtrack = deck();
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
    languages,
    writing,
    projects,
    socials,
    email,
    sectionTitle,
  } from '$lib/catalog';
  import SearchHead from '$lib/components/SearchHead.svelte';
  import Mixtape from '$lib/components/Mixtape.svelte';
  import Cover from '$lib/components/Cover.svelte';
  import Archive from '$lib/components/Archive.svelte';
  import Trail from '$lib/components/Trail.svelte';
  import SkillWeb from '$lib/components/SkillWeb.svelte';
  import { page } from '$app/state';
  import Reader from '$lib/components/Reader.svelte';
  import {language} from '$lib/language.svelte';
  const lang=language();
  const locale=$derived(lang.code);
  const t=$derived(lang.words);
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
    if (valid && dialog && soundtrack.entered) {
      const target = dialog;
      target.showModal();
      return () => target.close();
    }
  });

  let menu = $state(false);
  const active = $derived(data.section);
  const href = (id: string) =>
    base + '/' + (id === 'writing' ? 'writing/' : '#' + id);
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
    <nav id="navigation" class={{ menu }} aria-label={t.menu}>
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
        aria-label={t.language}
        value={locale}
        onchange={(e) => {
          menu = false;
          void lang.select(e.currentTarget.value);
        }}
      >
        {#each languages as language}
          <option
            value={language.code}
            lang={language.code==='bj'?'bho':language.code}
            dir={language.rtl ? 'rtl' : 'ltr'}
          >
            {language.name}
          </option>
        {/each}
      </select>
    </label>
    <button
      class="menuToggle"
      aria-label={t.menu}
      aria-controls="navigation"
      aria-expanded={menu}
      onclick={() => (menu = !menu)}
    >
      {#if menu}<X />{:else}<Menu />{/if}
    </button>
  </header>
  <Install />
  {#if lang.error}<p role="alert">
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
              href={base+'/read/'+entry.id+'/'}
              onclick={(e) => {
                if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                open(entry.id);
              }}
            >
              <span class="byline" lang={lang.tag} dir={lang.info.rtl ? 'rtl' : 'ltr'}>
                <span>{t[entry.type]} / <bdi>{entry.lang}</bdi></span>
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
      <Trail {t} {locale} />
      <SkillWeb {t} {locale} {open} />
      <Mixtape />
      <section class="block" id="contact">
        <div class="heading">
          <h2><Mail />{sectionTitle(t, locale, 'nav_connect')}</h2>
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
      aria-label={t.top}
    >
      <img src={base + '/spider.svg'} alt="" />
    </a>{/if}
  <footer dir="ltr">
    <span>© Parth Sidhu</span><a href={base+'/credits/'}><bdi>{t.credits_privacy}</bdi></a><span>
      Parth’s Almanac
    </span>
  </footer>
</div>

{#if valid}
  <dialog
    style:width={selected === 'resume' ? 'min(92vw, 570px)' : undefined}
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
