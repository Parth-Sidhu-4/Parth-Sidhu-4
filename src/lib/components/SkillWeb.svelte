<script lang="ts">
  import { sectionTitle } from '$lib/catalog';
  import { base } from '$app/paths';
  import { skills, study, projects, type Dictionary } from '$lib/catalog';
  import {
    CodeXml,
    Cpu,
    BrainCircuit,
    Server,
    Terminal,
    BookOpen,
    ArrowUpRight,
    Plus,
    Minus,
    Network,
  } from '@lucide/svelte';
  let {
    t,
    locale,
    open,
  }: { t: Dictionary; locale: string; open: (id: string) => void } = $props();
  const icons = [CodeXml, Cpu, BrainCircuit, Server, Terminal, BookOpen];
  const examples = [
    ['uav', 'portfolio'],
    ['plant', 'robot'],
    ['gan', 'demand', 'facevision'],
    ['rag', 'cipher'],
    [],
    [],
  ].map(ids => ids.filter(id=>projects.some(p=>p.id===id)));
  const names = $derived([
    ...skills.map((_, i) => t['skill_cat' + (i + 1) + '_name']),
    t.currently_learning_heading,
  ]);
  let active = $state(0);
  let bearing = $state(-150);
  function select(i:number) {
    bearing += ((i-active+9)%6-3)*60;
    active=i;
  }
  function point(i: number, r: number) {
    const angle = ((i - 2) * Math.PI) / 6;
    return [Math.cos(angle) * r, Math.sin(angle) * r];
  }
  const ring = (r: number) =>
    'M' +
    point(0, r) +
    Array.from(
      { length: 12 },
      (_, i) => 'Q' + point(i + 0.5, r * 0.78) + ' ' + point(i + 1, r),
    ).join('') +
    'Z';
</script>

<section class="block" id="skills">
  <div class="heading">
    <h2><Network />{sectionTitle(t, locale, 'skills_heading')}</h2>
    <span dir="ltr">0{active + 1} / 06</span>
  </div>
  <div class="spread">
    <div class="map" dir="ltr">
      <div class="dial">
        <svg
          viewBox="-200 -200 400 400"
          aria-hidden="true"
          fill="none"
          stroke="var(--paper)"
        >
          {#each [32, 60, 97, 139, 192, 253, 328, 432] as r}
            <path d={ring(r)} stroke-width="1.3" opacity=".55" />
          {/each}
          {#each Array(12) as _, i}
            <path d={'M0 0L' + point(i, 600)} stroke-width="2" opacity=".75" />
          {/each}
          {#key active}
            <path
              class="shot"
              d={'M0 0L' + point(2 * active, 144)}
              stroke="#ff392f"
              stroke-width="6"
            />
          {/key}
        </svg>
        <img style:transform={`rotate(${bearing}deg)`} src={base + '/spider.svg'} alt="" />
        {#each icons as Icon, i}
          <button
            class="node"
            style:left={50 + point(i * 2, 144)[0] / 4 + '%'}
            style:top={50 + point(i * 2, 144)[1] / 4 + '%'}
            aria-label={names[i]}
            title={names[i]}
            aria-pressed={active === i}
            onclick={() => select(i)}
          >
            <Icon /><small>0{i + 1}</small>
          </button>
        {/each}
      </div>
    </div>
    <div class="topics">
      {#each names as name, i}
        <button
          class="title"
          aria-expanded={active === i}
          onclick={() => select(i)}
        >
          <span>0{i + 1}</span>{name}{#if active === i}<Minus />{:else}<Plus
            />{/if}
        </button>
        {#if active === i}
          <div class="info" aria-live="polite">
            <p>
              {i === skills.length
                ? study.map((s) => t['learning_' + s]).join(' · ')
                : skills[i]}
            </p>
            {#if examples[i].length}
              <div class="work">
                {#each examples[i] as id}
                  <button onclick={() => open(id)}>
                    {locale === 'en'
                      ? projects.find((p) => p.id === id)?.title
                      : t['project_' + id + '_title']}<ArrowUpRight size={16} />
                  </button>
                {/each}
              </div>
            {/if}
          </div>
        {/if}
      {/each}
    </div>
  </div>
</section>

<style>
  .heading span { white-space: nowrap; }
  .heading span,
  .title span {
    font: 500 16px var(--mono);
  }
  .spread {
    display: grid;
    grid-template-columns: 42% 1fr;
    border: 3px solid;
    margin: 1.5cqw 1cqw 2cqw;
    box-shadow: 5px 5px var(--ink);
  }
  .map {
    display: grid;
    place-items: center;
    overflow: hidden;
    background:
      radial-gradient(circle, #f549383b 1px, transparent 1.6px) 0 0/6px 6px,
      radial-gradient(ellipse, #621719, #09090b 70%);
    border-inline-end: 3px solid;
  }
  .dial {
    width: min(100%, 480px);
    aspect-ratio: 1;
    position: relative;
    display: grid;
    place-items: center;
  }
  .dial > svg {
    position: absolute;
    width: 100%;
    overflow: visible;
  }
  .dial img {
    position: absolute;
    width: 19%;
    transition: transform .32s cubic-bezier(.2,.85,.3,1.16);
  }
  .shot {
    stroke-dasharray: 150;
    animation: shoot 0.26s ease-out, inkSplit .22s steps(1,end);
  }
  @keyframes inkSplit {
    0%,100% {filter:none}
    24% {filter:drop-shadow(-5px 2px #ae4dff) drop-shadow(4px -2px #acfc27)}
    59% {filter:drop-shadow(3px 0 #13edff) drop-shadow(-2px 1px #b83cff)}
    81% {filter:none}
  }
  @keyframes shoot {
    from {
      stroke-dashoffset: 150;
    }
  }
  .node {
    position: absolute;
    transform: translate(-50%, -50%);
    width: 17%;
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    background: var(--paper);
    border-radius: 50%;
    border: 3px solid var(--ink);
    box-shadow: 0 0 0 2px var(--paper);
    transition: scale 0.2s;
    transform-origin: 0 0;
  }
  .node :global(svg) {
    width: 52%;
    height: 52%;
  }
  .node small {
    position: absolute;
    right: -13%;
    bottom: -6%;
    background: var(--ink);
    color: white;
    padding: 1px 5px;
    font: 500 13px var(--mono);
  }
  .node[aria-pressed='true'],
  .node:hover {
    background: var(--red);
    color: white;
    scale: 1.12;
  }
  .node[aria-pressed='true'] small {
    background: var(--paper);
    color: var(--ink);
  }
  .topics {
    align-self: center;
  }
  .title {
    display: flex;
    align-items: center;
    text-align: start;
    gap: 1.3rem;
    width: 100%;
    padding: 12px 1.6cqw;
    border-top: 2px solid var(--ink);
    font: 700 clamp(18px, 1.6cqw, 28px)/1.15 var(--sans);
  }
  .title:first-child {
    border: 0;
  }
  .title :global(svg) {
    margin-inline-start: auto;
    flex-shrink: 0;
  }
  .title[aria-expanded='true'] {
    background: var(--red);
    color: white;
  }
  .info {
    padding: 16px 1.6cqw;
    font: 500 clamp(17px, 1.4cqw, 23px)/1.45 var(--sans);
  }
  .work {
    display: flex;
    gap: 8px 18px;
    flex-wrap: wrap;
    margin-top: 12px;
  }
  .work button {
    display: flex;
    align-items: center;
    text-align: start;
    border-bottom: 1px solid;
    font: 500 14px var(--mono);
  }
  .work :global(svg) {
    flex-shrink: 0;
  }
  @media (max-width: 760px) {
    .spread {
      display: block;
      margin: 16px 4px 24px 0;
    }
    .dial {
      width: min(84%, 320px);
    }
    .map {
      border: 0;
    }
    .title,
    .info {
      padding: 12px;
    }
    .title {
      gap: 12px;
    }
  }
</style>
