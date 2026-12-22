<script lang="ts">
  import {language} from '$lib/language.svelte';
  const lang=language();
  const chapters={
    lab:[928,'#15cee2'], missions:[616,'#ffc32c'], origin:[1610,'#ff6060'],
    powers:[65,'#ff90cd'], portal:[1218,'#15cee2']
  } as const;
  let {name}:{name:keyof typeof chapters}=$props();
  const world=$derived(chapters[name]);
</script>

<div class="chapter" style:--tint={world[1]}>
  <bdi>{lang.words.earth.replace('1218',String(world[0]))}</bdi>
  <strong>{lang.words[name]}</strong>
  <svg viewBox="0 0 210 48" aria-hidden="true">
    <g fill="none" stroke="var(--tint)">
      {#each [0,1,2,3,4,5] as i}
        <path d={`M0 ${i*10} Q105 24 164 24 L210 ${i*11-4}`} opacity=".6"/>
      {/each}
      {#each [60,93,117,137] as x}
        <path d={`M${x} 0q-16 24 0 48`} opacity=".4"/>
      {/each}
      <g transform="translate(164 24) skewX(-16)">
        {#each [1,.77,.56,.36] as scale,i}
          <path d="M-34 0 -17 -29 17 -29 34 0 17 29 -17 29Z" transform={`scale(${scale}) rotate(${i*12})`} stroke={i===1?'#ff3434':'var(--tint)'} stroke-width={3/scale} fill="#100d0d"/>
        {/each}
        <circle r="5" fill="#fff5da"/>
      </g>
    </g>
  </svg>
</div>

<style>
  .chapter{isolation:isolate;position:relative;display:flex;align-items:center;gap:clamp(9px,1.3cqw,22px);background:radial-gradient(#ffffff20 1px,transparent 1.3px) 0 0/5px 5px,var(--ink);padding:5px 1cqw 7px;color:var(--paper);overflow:hidden}
  bdi{flex:none;padding:3px 9px;background:var(--tint);color:var(--ink);font:700 clamp(11px,1cqw,16px)/1.4 var(--mono);transform:skew(-8deg);text-transform:uppercase}
  strong{font:italic 800 clamp(15px,1.32cqw,23px)/1.32 var(--sans);letter-spacing:.035em;text-transform:uppercase;overflow-wrap:anywhere;text-shadow:2px 2px #ae1a21}
  svg{position:absolute;inset-inline-end:0;top:50%;transform:translateY(-50%);width:min(40%,230px);z-index:-1;mask-image:linear-gradient(90deg,transparent,#000 60%)}
  :global([dir=rtl]) svg{transform:translateY(-50%) scaleX(-1)}
  @media(max-width:760px){.chapter{padding:6px 8px;padding-inline-end:55px}svg{width:150px;mask-image:linear-gradient(90deg,transparent 58%,#000 75%)}strong{font-size:14px}bdi{padding:3px 5px}}
</style>
