<script lang="ts">
  import { X, ArrowUpRight } from '@lucide/svelte';
  import { base } from '$app/paths';

  import { writing, projects, textOf, type Dictionary } from '$lib/catalog';
  import Plate from './Plate.svelte';
  import ResumePicker from './ResumePicker.svelte';
  let { id, t, close }: { id: string; t: Dictionary; close: () => void } = $props();
  const project = $derived(projects.find((p) => p.id === id));
  const entry = $derived(writing.find((w) => w.id === id));
  const isResume = $derived(id === 'resume');
  const title = $derived(project ? t['project_' + id + '_title'] : (entry?.title ?? t.resume));
</script>

<div class="inside">
  <div class="tools">
    <button class="back" aria-label={t.close} onclick={close}><X />{t.close}</button>
  </div>
  {#if isResume}
    <ResumePicker {t} />
  {:else}
  <div class="paper">
    {#if project}
      {#if project.image}
        <img class="project-photo" src={base + project.image} alt={title} />
      {:else}
      <div class="project-art">
        <Plate image={project.image} art={project.art} />
        <div aria-hidden="true"><Plate image={project.image} art={project.art} /></div>
      </div>
      {/if}
      <div class="meta" dir="ltr">{project.category} &nbsp; / &nbsp; {project.tools}</div>
      <h2>{title}</h2>
      <p class="description">{t['project_' + id + '_desc']}</p>
      {#each project.gallery as picture}
        <a href={base + picture} target="_blank" rel="noopener">
          <img class="project-photo" loading="lazy" src={base + picture} alt={title} />
        </a>
      {/each}
      {#if project.url}<a class="solid" href={project.url} target="_blank" rel="noreferrer">
          {t.view_project_link}
          <ArrowUpRight />
        </a>{/if}
    {:else if entry}
      <article lang={entry.lang} dir="ltr">
        <h2>{entry.title}</h2>
        {#if entry.image}<img src={base + entry.image} alt="" />{/if}
        {#if entry.type === 'poem'}
          <div class="verse">{textOf(entry)}</div>
          {#if id === 'poem-lost-whispers-of-hope'}
            <a
              class="line-link"
              href="https://www.instagram.com/reel/DHI-WSePT4W/"
              target="_blank"
              rel="noreferrer"
            >
              Instagram <ArrowUpRight />
            </a>
          {/if}
        {:else}
          {#if !entry.body.includes('<')}
            <div class="verse">{textOf(entry)}</div>
          {:else}
          <!-- Only repository-authored static HTML, validated by scripts/check.mjs. -->
          {@html textOf(entry)}
          {/if}
        {/if}
      </article>
    {/if}
  </div>
  {/if}
</div>

<style>
  .project-photo {display:block;max-width:100%;max-height:65vh;margin:0 auto 1.25rem}
  .project-art {position:relative;overflow:hidden}
  .project-art > div {
    position:absolute;
    inset:0;
    pointer-events:none;
    opacity:0;
    animation:register .28s steps(1,end);
  }
  @keyframes register {
    0%,100% {opacity:0}
    12% {opacity:.9;transform:translateX(-12px);filter:sepia(1) saturate(5.6) hue-rotate(285deg);clip-path:polygon(0 15%,100% 7%,100% 32%,0 38%)}
    36% {opacity:.8;transform:translateX(16px);filter:sepia(1) saturate(5.6) hue-rotate(155deg);clip-path:polygon(0 44%,100% 44%,100% 53%,0 60%)}
    61% {opacity:.6;transform:translateX(-6px);filter:sepia(1) saturate(5.6) hue-rotate(300deg);clip-path:inset(69% 0 14%)}
    83% {opacity:.4;transform:translateX(3px);clip-path:inset(21% 0 72%)}
  }
  .inside {
    max-width: 920px;
    margin: auto;
  }
  .back {
    display: flex;
    gap: 10px;
    align-items: center;
    margin-inline-end: auto;
    text-decoration: none;
  }
  .tools {
    display: flex;
    align-items: center;
    position: sticky;
    top: 0;
    z-index: 1;
    background: var(--paper);
    border-bottom: 2px solid;
    padding: 8px 12px 8px 4%;
    gap: 10px;
    font: 500 16px var(--mono);
  }
  .paper {
    padding: clamp(18px, 4vw, 46px);
  }
  .meta {
    font: 500 15px/1.4 var(--mono);
    margin: 1.5rem 0;
    text-transform: uppercase;
    color: var(--red);
  }
  h2 {
    font-size: clamp(28px, 4vw, 48px);
    line-height: 1.15;
    display: block;
  }
  .description {
    font: 400 21px/1.5 var(--sans);
    margin: 1.2rem 0;
  }
  article {
    font:
      20px/1.65 Georgia,
      serif;
  }
  article img {
    max-width: 100%;
    display: block;
    margin: 1.8rem auto;
    max-height: 330px;
  }
  article :global(p) {
    margin: 1em 0;
  }
  article:lang(hi) h2 {
    font-family: var(--sans);
    font-weight: 700;
    line-height: 1.45;
  }
  .verse {
    white-space: pre-line;
    margin-block: 1.4rem;
  }
  @media print {
    .tools {
      display: none;
    }
    .paper {
      padding: 0;
    }
  }
</style>
