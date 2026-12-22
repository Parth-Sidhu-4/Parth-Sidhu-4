<script lang="ts">
  import { sectionTitle } from '$lib/catalog';
  import { base } from '$app/paths';
  import { experience, schools, type Dictionary } from '$lib/catalog';
  import {
    BriefcaseBusiness,
    GraduationCap,
    ChevronLeft,
    ChevronRight,
  } from '@lucide/svelte';
  let { t, locale }: { t: Dictionary; locale: string } = $props();
  import {orgs,logos} from '$lib/catalog';
  const logo=(id:string)=>base+(logos as Record<string,string>)[id];
  let indices = $state([0, 0]);
  function move(i: number, d: number) {
    const n=i?schools.length:orgs.length;
    indices[i] = (indices[i] + d + n) % n;
  }
  let x = 0,
    y = 0;
</script>

<section class="block" id="experience">
  <div class="dual">
    {#each [orgs, schools] as group, g}
      <div class="trail">
        <h2>
          {#if g}<GraduationCap />{sectionTitle(t, locale, 'education_heading')}{:else}<BriefcaseBusiness
            />{sectionTitle(t, locale, 'experience_heading')}{/if}
        </h2>
        <div class="badges" dir="ltr">
          <svg
            aria-hidden="true"
            viewBox="0 0 600 100"
            preserveAspectRatio="none"
          >
            <path
              d="M0 50 Q60 76 108 50 Q210 103 300 50 Q395 103 492 50 Q550 76 600 50 M0 40Q50 56 108 50Q210 80 300 50Q395 80 492 50Q550 56 600 40"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            />
          </svg>
          {#each group as org, i}
            <button
              class="seal"
              aria-pressed={i === indices[g]}
              aria-label={g
                ? t['edu_' + org + '_institute']
                : t[experience[i][0]]}
              onclick={() => (indices[g] = i)}
            >
              <img loading="lazy" src={logo(org)} alt="" />
            </button>
          {/each}
        </div>
        <div
          class="story"
          role="group"
          aria-live="polite"
          ontouchstart={(e) => {
            x = e.touches[0].clientX;
            y = e.touches[0].clientY;
          }}
          ontouchend={(e) => {
            let dx = e.changedTouches[0].clientX - x;
            if (
              Math.abs(dx) >
              Math.max(40, Math.abs(e.changedTouches[0].clientY - y))
            )
              move(g, dx > 0 ? -1 : 1);
          }}
        >
          {#key indices[g]}
            <div class="sheet">
              {#if g}
                <h3>{t['edu_' + schools[indices[g]] + '_institute']}</h3>
                <p>{t['edu_' + schools[indices[g]] + '_degree']}</p>
              {:else}
                <small>{t[experience[indices[g]][2]]}</small>
                <h3>{t[experience[indices[g]][0]]}</h3>
                <strong>{t[experience[indices[g]][1]]}</strong>
                <p>{t[experience[indices[g]][3]]}</p>
              {/if}
            </div>{/key}
          <div class="pager" dir="ltr">
            <button
              aria-label={'Previous ' + (g ? 'school' : 'internship')}
              onclick={() => move(g, -1)}
            >
              <ChevronLeft />
            </button>{String(indices[g]+1).padStart(2,'0')} / {String(group.length).padStart(2,'0')}<button
              aria-label={'Next ' + (g ? 'school' : 'internship')}
              onclick={() => move(g, 1)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      </div>
    {/each}
  </div>
</section>

<style>
  .dual {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }
  .trail {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .trail:before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background: var(--web) right top/36% auto no-repeat;
    transform: scaleX(-1);
    opacity: 0.25;
  }
  .trail:first-child {
    border-inline-end: 2px solid;
  }
  h2 {
    padding: 15px 2cqw;
    border-bottom: 1.5px solid;
    background: var(--paper);
  }
  .badges {
    flex-wrap: wrap;
    position: relative;
    display: flex;
    justify-content: space-around;
    align-items: center;
    padding: 2cqw 0;
  }
  .badges svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: -1;
  }
  .seal {
    position: relative;
    width: clamp(76px, 8.4cqw, 156px);
    aspect-ratio: 1;
    border-radius: 100%;
    border: 2px solid var(--ink);
    background: var(--paper);
    box-shadow: 3px 3px var(--ink);
    display: grid;
    place-items: center;
    transition: transform 0.2s;
  }
  .seal img {
    width: 76%;
    height: 76%;
    position: absolute;
    object-fit: contain;
    mix-blend-mode: multiply;
    filter: grayscale(1) contrast(1.4);
  }
  .seal[aria-pressed='true'] {
    box-shadow: 4px 5px var(--red);
    transform: translateY(-4px);
    outline: 2px solid var(--red);
    outline-offset: -6px;
  }
  .seal[aria-pressed='true'] img,
  .seal:hover img {
    filter: saturate(0.9) contrast(1.15);
  }
  .seal:hover {
    transform: translateY(-6px) rotate(4deg);
  }
  .story {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    margin: 0 2cqw 2cqw;
    padding: 1.6cqw;
    border: 2px solid;
    background: var(--paper);
    box-shadow: 4px 4px var(--ink);
    font: 400 clamp(18px, 1.39cqw, 24px)/1.4 var(--sans);
    touch-action: pan-y pinch-zoom;
  }
  .sheet {
    animation: ink 0.25s ease-out;
  }
  @keyframes ink {
    from {
      transform: translateY(6px);
      opacity: 0.45;
    }
  }
  h3 {
    font: 400 clamp(24px, 2.25cqw, 42px)/1.22 var(--display);
    margin: 4px 0 8px;
  }
  :global(.translated) h3 {
    font: 700 24px/1.3 var(--sans);
  }
  small,
  .pager {
    font: 500 15px var(--mono);
    color: var(--red);
  }
  .pager {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 12px;
    color: var(--ink);
  }
  .pager button {
    width: 38px;
    height: 36px;
    display: grid;
    place-items: center;
    border: 1.5px solid;
  }
  .pager button:hover {
    background: var(--ink);
    color: white;
  }
  @media (max-width: 760px) {
    .dual {
      display: block;
    }
    .trail:first-child {
      border: 0;
      border-bottom: 3px solid;
      padding-bottom: 16px;
    }
    .story {
      padding: 16px;
      margin: 0 5px 20px;
    }
    .badges {
    flex-wrap: wrap;
      padding: 24px 0;
    }
    .seal {
      width: 22cqw;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .sheet {
      animation: none;
    }
  }
</style>
