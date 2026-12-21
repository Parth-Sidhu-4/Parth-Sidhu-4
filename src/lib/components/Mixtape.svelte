<script lang="ts">
  import {base} from '$app/paths';
  import {Disc3,SkipBack,SkipForward,ArrowUpRight,Play} from '@lucide/svelte';
  import {tracks} from '$lib/data/music.json';
  import {deck} from '$lib/music.svelte';
  const d=deck();
  const number=(i:number)=>String(i+1).padStart(2,'0');
</script>

<section id="mixtape" class="block" dir="ltr" lang="en">
  <div class="heading">
    <h2><Disc3 />Parth’s mixtape</h2>
    <a class="line-link" href={base+'/credits/#part-5'}>Music credits <ArrowUpRight /></a>
  </div>
  <div class="deck">
    <div class="player">
      <div class="sleeve">
        <div class="label"><b>PS / {number(d.index)}</b><span>33⅓ RPM</span></div>
        <button aria-label={d.enabled?'Next song':'Enable music'} class={['vinyl',{playing:d.playing}]} onclick={()=>d.enabled?d.choose(d.index+1):d.prompt=true}>
          <img src={base+'/spider.svg'} alt="" />
        </button>
        {#if !d.enabled}<button class="enable" onclick={()=>d.prompt=true}><Play size={16} fill="currentColor" /> Play on YouTube</button>{/if}
      </div>
      <div class="controls">
        <button aria-label="Previous track" onclick={()=>d.choose(d.index-1)}><SkipBack /></button>
        <div aria-live="polite"><strong>{d.song.title}</strong><small>{d.song.artist}</small></div>
        <button aria-label="Next track" onclick={()=>d.choose(d.index+1)}><SkipForward /></button>
      </div>
      <div class="links">
        <a href={'https://www.youtube.com/watch?v='+d.song.video} target="_blank" rel="noopener">Open on YouTube <ArrowUpRight size={14} /></a>
        
      </div>
    </div>
    <div class="queue">
      {#each tracks as track,i}
        <button aria-pressed={d.index===i} onclick={()=>d.choose(i)}>
          <span>{number(i)}</span><div>{track.title}<small>{track.artist}</small></div>
          {#if d.index===i}<img src={base+'/spider.svg'} alt="" />{/if}
        </button>
      {/each}
    </div>
  </div>
</section>

<style>
  .deck{display:grid;grid-template-columns:1.28fr 1fr;border:3px solid;margin:0 0 2rem;box-shadow:5px 5px var(--red)}
  .player{background:var(--ink);color:var(--paper);min-width:0;padding:clamp(6px,1vw,18px);display:flex;flex-direction:column;justify-content:center}
  .sleeve{width:100%;flex:1;min-height:205px;border:0}
  .sleeve{display:flex;align-items:center;flex-direction:column;justify-content:space-evenly;gap:10px;min-height:310px;padding:12px;background:var(--web) right top/55% auto no-repeat,radial-gradient(#5004 1px,transparent 1.5px) 0 0/5px 5px,var(--red)}
  .label,.links,.controls{display:flex;align-items:center;justify-content:space-between;width:100%;gap:8px}
  .label{font:16px var(--mono);letter-spacing:.12em;border-bottom:3px solid}
  .vinyl{display:grid;place-items:center;width:min(75%,330px);aspect-ratio:1;border-radius:50%;border:5px solid black;box-shadow:5px 6px #180101aa,0 0 0 2px var(--paper);background:repeating-radial-gradient(circle,#fff1 0 1px,transparent 1px 4px),conic-gradient(#101010,#666 40deg,#111 70deg,#050505 180deg,#555 220deg,#111 250deg,#101010);animation:spin 12s linear infinite}
  .vinyl.playing{animation-duration:3.5s}
  .vinyl img{width:42%;padding:5%;border:3px solid black;border-radius:50%;background:var(--web) center/cover,var(--red)}
  @keyframes spin{to{transform:rotate(1turn)}}
  .enable{display:flex;align-items:center;gap:8px;padding:10px 14px;background:var(--paper);color:var(--ink);box-shadow:4px 4px var(--ink);font:bold 18px var(--sans);transform:rotate(-2deg)}
  .controls{text-align:center;padding:12px 0}
  .controls button{padding:10px;border:1px solid}
  strong,small{display:block}
  strong{font:clamp(17px,1.45vw,21px) var(--display)}
  small{font:14px/1.2 var(--sans);margin-top:2px}
  .links{font:14px var(--sans)}
  .links>*{padding:8px 0}
  .queue{display:grid;grid-template-rows:none;grid-auto-rows:1fr}
  .queue button{display:grid;grid-template-columns:2em 1fr 1.3em;align-items:center;text-align:left;font:clamp(16px,1.35vw,20px) var(--display);padding:5px 3%;min-height:54px;border-bottom:1px solid var(--ink)}
  .queue button:last-child{border:0}
  .queue span{font: .75em var(--mono);color:var(--red)}
  .queue button:hover{background:#ffd748}
  .queue button[aria-pressed=true],.controls button:hover{background:var(--red);color:white}
  .queue button[aria-pressed=true] span{color:inherit}
  .queue img{width:100%}
  @media(max-width:760px){.deck{grid-template-columns:100%}.heading a{font-size:13px}.heading h2{font-size:23px}}
</style>
