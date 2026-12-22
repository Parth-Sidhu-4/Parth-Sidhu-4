<script lang="ts">
  import { base } from '$app/paths';
  import { sectionTitle } from '$lib/catalog';
  import { ArrowUpRight, ChevronLeft, ChevronRight, Folder, Pause, Play } from '@lucide/svelte';
  import { projects, type Dictionary } from '$lib/catalog';
  import { onMount } from 'svelte';
  import Plate from './Plate.svelte';
  let { t, locale, open }: { t: Dictionary; locale: string; open: (id: string) => void } = $props();
  let start = $state(0),
    expanded = $state(false),
    width = $state(1200);
  const count = $derived(Math.min(projects.length,width < 620 ? 1 : width < 980 ? 2 : 3));
  const last = $derived(projects.length - count);
  const w = $derived(1000/Math.max(1,last));
  const pos = $derived(Math.min(start, last));
  let section: HTMLElement;
  let paused = $state(false);
  let inView = $state(false);
  let holding = $state(false);
  let manual = $state(false);
  let revision = $state(0);
  onMount(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const preference = () => { paused = motion.matches; };
    preference();
    motion.addEventListener('change', preference);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .35;
    }, {threshold: [0, .35]});
    observer.observe(section);
    const release = () => { holding = false; };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', preference);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
    };
  });
  $effect(() => {
    if (expanded || !last || paused || !inView || holding) return;
    // Restart the countdown even if a slider drag ends on the current project.
    void revision;
    const interval = window.setInterval(() => {
      if ((matchMedia("(hover: hover)").matches && section.querySelector(".panels:hover, .silk:hover")) ||
          document.hidden || document.querySelector('dialog[open]') ||
          section.querySelector(':focus-visible') || section.querySelector('.panel:focus')) return;
      manual = false;
      start = (pos + 1) % (last + 1);
    }, manual ? 8000 : 4500);
    return () => clearInterval(interval);
  });
  function select(index:number) {
    start=index;
    manual=true;
    revision++;
  }
  let x = 0,
    y = 0;
  function step(delta: number) {
    select((pos + delta + last + 1) % (last + 1));
  }
</script>

<div class="block" id="projects" role="region" aria-label={sectionTitle(t, locale, 'files')} bind:clientWidth={width} bind:this={section}
  onpointerdown={()=>holding=true}>
  <div class="heading">
    <h2><Folder fill="currentColor" />{sectionTitle(t, locale, 'files')}</h2>
    <div class="controls" dir="ltr">
      <button class="line-link" aria-expanded={expanded} onclick={() => (expanded = !expanded)}>
        {expanded ? t.less : t.all}
      </button>
      {#if !expanded && last>0}
        <button class="turn" aria-label="Previous projects" onclick={() => step(-1)}>
          <ChevronLeft />
        </button>
        <button class="turn" aria-label="Next projects" onclick={() => step(1)}>
          <ChevronRight />
        </button>
      {/if}
    </div>
  </div>
  <div
    class="panels"
    role="group"
    style:--count={count}
    dir="ltr"
    ontouchstart={(e) => {
      x = e.touches[0].clientX;
      y = e.touches[0].clientY;
    }}
    ontouchend={(e) => {
      let dx = e.changedTouches[0].clientX - x;
      if (!expanded && Math.abs(dx) > Math.max(40, Math.abs(e.changedTouches[0].clientY - y)))
        step(dx > 0 ? -1 : 1);
    }}
  >
    {#each projects as p, i (p.id)}
      <a class="panel" hidden={!(expanded || (i >= pos && i < pos + count))} href={base+'/read/'+p.id+'/'} aria-haspopup="dialog" onclick={(e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        open(p.id);
      }}>
        <div class="art"><Plate image={p.image} art={p.art} /><b>{String(i + 1).padStart(2, '0')}</b></div>
        <div class="body">
          <small>{p.category}</small><strong dir="auto">
            {locale === 'en' ? p.title : t['project_' + p.id + '_title']}
          </strong><ArrowUpRight />
        </div>
      </a>
    {/each}
  </div>
  {#if !expanded && last>0}<div class="thread" dir="ltr">
      <span aria-live={manual ? "polite" : "off"}>{String(pos + 1).padStart(2, '0')}</span>
      <div class="silk">
        <svg viewBox="0 0 1000 36" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 18H1000" stroke="currentColor" fill="none" stroke-width="2" />
          {#each Array(last) as _, i}
            <path
              d={'M' + i * w + ' 18 q' + w / 2 + ' 20 ' + w + ' 0 q' + -w / 2 + ' -20 ' + -w + ' 0'}
              stroke="currentColor"
              fill="none"
            />
          {/each}
          {#each Array(last + 1) as _, i}<circle cx={(1000 * i) / last} cy="18" r="4" />{/each}
        </svg>
        <div class="track" aria-hidden="true">
          <span class={['rider',{holding}]} style:left={pos/last*100+'%'}></span>
        </div>
        <input
          aria-label="Slide projects"
          type="range"
          min="0"
          max={last}
          value={pos}
          oninput={(e) => select(e.currentTarget.valueAsNumber)}
        />
      </div>
      <span>{projects.length}</span>
      <button class="cycle" aria-label={paused ? 'Resume project rotation' : 'Pause project rotation'}
        title={paused ? 'Resume project rotation' : 'Pause project rotation'}
        onclick={()=>{paused=!paused;manual=false}}>
        {#if paused}<Play size={16} fill="currentColor"/>{:else}<Pause size={16} fill="currentColor"/>{/if}
      </button>
    </div>{/if}
</div>

<style>
  a.panel {color:inherit;text-decoration:none}
  .controls,
  .turn,
  .thread {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .line-link {
    margin-right: 1.1rem;
  }
  .turn {
    border: 2px solid;
    justify-content: center;
    width: 41px;
    height: 38px;
  }
  .turn:hover {
    color: white;
    background: var(--ink);
    border-color: var(--ink);
  }
  .panels {
    display: grid;
    grid-template-columns: repeat(var(--count), minmax(0, 1fr));
    gap: 1.55cqw;
    padding: 1.5cqw 0.8cqw;
    touch-action: pan-y pinch-zoom;
  }
  .panel {
    background: var(--paper);
    text-align: left;
    display: flex;
    flex-direction: column;
    box-shadow: 4px 4px var(--ink);
    border: 2px solid var(--ink);
    transition:
      transform 0.22s,
      box-shadow 0.22s;
    animation: land 0.32s ease-out;
  }
  .panel[hidden] {
    display: none;
  }
  @keyframes land {
    from {
      transform: translateY(-6px) rotate(-1deg);
    }
  }
  @media (hover: hover) {
    .panel:hover {
      transform: translate(-3px, -4px) rotate(-0.65deg);
      box-shadow: 7px 8px var(--red);
    }
  }
  .art {
    position: relative;
    width: 100%;
    overflow: hidden;
    border-bottom: 2px solid black;
  }
  .art :global(.plate) {
    height: auto;
    aspect-ratio: 3.35;
    transition: transform 0.32s;
  }
  .panel:hover .art :global(.plate) {
    transform: scale(1.07);
  }
  .art b {
    position: absolute;
    top: 0;
    left: 0;
    padding: 4px 15px 6px 9px;
    background: var(--ink);
    color: white;
    font: 400 21px var(--display);
    clip-path: polygon(0 0, 100% 0, 78% 100%, 0 100%);
  }
  .body {
    position: relative;
    width: 100%;
    padding: 14px 46px 18px 16px;
  }
  .body :global(svg) {
    position: absolute;
    right: 12px;
    bottom: 18px;
    width: 30px;
    height: 30px;
  }
  small,
  .thread {
    font: 500 14px var(--mono);
    text-transform: uppercase;
  }
  strong {
    display: block;
    font: 400 clamp(22px, 2cqw, 40px)/1.24 var(--display);
    margin-top: 6px;
    overflow-wrap: anywhere;
  }
  :global(.translated) strong {
    font: 700 21px/1.3 var(--sans);
  }
  .thread {
    gap: 16px;
    padding: 0 1cqw 1.2cqw;
  }
  .silk {
    position: relative;
    flex: 1;
    height: 44px;
  }
  .silk svg {
    position: absolute;
    width: calc(100% - 34px);
    left: 17px;
    top: 4px;
    height: 36px;
    overflow: visible;
  }
  .track {position:absolute;inset:5px 17px;pointer-events:none}
  .rider {
    position:absolute;
    width:34px;
    height:34px;
    transform:translateX(-50%);
    background:var(--spider) center/contain no-repeat;
    transition:left .4s cubic-bezier(.2,.75,.2,1);
  }
  .rider.holding {transition:none}
  .cycle {display:grid;place-items:center;width:40px;height:40px;border:1.5px solid}
  .cycle:hover {color:var(--red)}
  input {
    appearance: none;
    background: transparent;
    position: absolute;
    inset: 0;
    margin: 0;
    width: 100%;
    height: 44px;
    cursor: grab;
  }
  input:active {
    cursor: grabbing;
  }
  input::-webkit-slider-thumb {
    appearance: none;
    background: transparent;
    width: 34px;
    height: 34px;
  }
  input::-moz-range-thumb {
    background: transparent;
    width: 34px;
    height: 34px;
    border: 0;
  }
  @media (max-width: 720px) {
    .panels {
      padding: 16px 4px;
      gap: 18px;
    }
    .controls {
      gap: 4px;
    }
    .line-link {
      margin-right: 4px;
    }
    .turn {
      width: 34px;
      height: 36px;
    }
    .controls { margin-inline-start: auto; }
    .heading {
      gap: 6px;
      flex-wrap: wrap;
    }
    .thread {
      padding-bottom: 12px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .panel {
      animation: none;
    }
  }
</style>
