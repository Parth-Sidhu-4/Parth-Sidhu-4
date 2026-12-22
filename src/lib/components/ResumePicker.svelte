<script lang="ts">
  import resumes from '$lib/data/resumes.json';
  import { base } from '$app/paths';
  import { ArrowUpRight, Cpu, CodeXml, Download, RadioTower } from '@lucide/svelte';
  import type { Dictionary } from '$lib/catalog';
  let { t }: { t: Dictionary } = $props();
  const suits = [
    { path: resumes.communication, file: 'Communication', label: 'resume_comms', icon: RadioTower, ink: '#65e1ef' },
    { path: resumes.hardware, file: 'Hardware', label: 'resume_hardware', icon: Cpu, ink: '#ffc834' },
    { path: resumes.software, file: 'Software_AI', label: 'resume_software', icon: CodeXml, ink: '#ff6460' },
  ].map(suit=>({...suit, filename:'Parth_Sidhu_Resume_' + suit.file + '.pdf'}));
  // iPadOS can identify itself as a Mac in desktop browsing mode.
  const download = typeof navigator !== 'undefined' && (
    /Android|iPhone|iPod|iPad|Mobile|Tablet|Silk\/|Kindle/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ||
    (navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse) and (hover: none)').matches)
  );
</script>

<div class="banner" style:--web={'url("'+base+'/web.svg")'}>
  <div><b>{t.resume}</b><h2>{t.pick_suit}</h2></div>
  <img src={base+'/spider.svg'} alt="" />
</div>
<div class="files">
  {#each suits as {path, filename, icon: Icon, ink, label}, i}
    <a href={base + path} data-sveltekit-reload
      download={download ? filename : undefined} target={download ? undefined : '_blank'}
      rel="noopener" style:--ink-color={ink}>
      <span class="stamp"><Icon size={32} strokeWidth={2.4}/><small dir="ltr">0{i+1}</small></span>
      <strong>{t[label]}</strong>
      <span class="action">{#if download}<Download size={22}/>{:else}<ArrowUpRight size={24}/>{/if}PDF</span>
    </a>
  {/each}
</div>

<style>
  .banner{position:relative;isolation:isolate;display:flex;align-items:center;justify-content:space-between;gap:12px;background:radial-gradient(#ffffff24 1px,transparent 1.4px) 0 0/6px 6px,#111;color:var(--paper);padding:20px 5%;overflow:hidden}
  .banner::before{content:'';position:absolute;inset:0;background:var(--web) top right/200px auto no-repeat;filter:invert(1);opacity:.32;z-index:-1}
  .banner img{width:clamp(46px,13vw,78px);transform:rotate(14deg)}
  b{display:inline-block;background:var(--red);color:white;font:700 15px/1.4 var(--sans);padding:2px 10px;transform:rotate(-2deg)}
  h2{display:block;margin-top:8px;font:800 clamp(24px,5vw,38px)/1.25 var(--sans);overflow-wrap:anywhere}
  h2:lang(en){font:italic 400 clamp(32px,7vw,48px)/1.16 var(--display);text-transform:uppercase;text-shadow:2px 3px var(--red)}
  .files{display:grid;gap:12px;padding:5%}
  a{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:clamp(10px,3vw,18px);border:2px solid;box-shadow:3px 3px var(--ink),7px 3px var(--ink-color);text-decoration:none;color:var(--ink);padding-inline-end:12px;font:700 clamp(16px,3.8vw,23px)/1.25 var(--sans);transition:transform .15s}
  a:is(:hover,:focus-visible){transform:translateY(-2px);box-shadow:4px 5px var(--red);background:white}
  .stamp{align-self:stretch;min-height:76px;width:clamp(56px,14vw,90px);display:grid;place-items:center;position:relative;background:radial-gradient(#0003 1px,transparent 1.3px) 0 0/5px 5px,var(--ink-color);border-inline-end:2px solid}
  small{position:absolute;bottom:0;inset-inline-end:0;background:var(--ink);padding:0 4px;color:white;font:500 12px var(--mono)}
  strong{min-width:0;overflow-wrap:anywhere;padding-block:10px}
  .action{display:grid;justify-items:center;font:500 12px var(--mono);color:var(--red)}
</style>
