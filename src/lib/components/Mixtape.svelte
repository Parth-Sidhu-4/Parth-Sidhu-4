<script lang="ts">
  import {base} from '$app/paths';
  import {CassetteTape,SkipBack,SkipForward,ArrowUpRight,Play} from '@lucide/svelte';
  import {tracks} from '$lib/data/music.json';
  let index=$state(0), enabled=$state(false);
  const song=$derived(tracks[index]);
  const number=(i:number)=>String(i+1).padStart(2,'0');
</script>

<section id="mixtape" class="block" dir="ltr" lang="en">
  <div class="heading">
    <h2><CassetteTape />Parth’s mixtape</h2>
    <a class="line-link" href={base+'/credits/#part-5'}>Music credits <ArrowUpRight /></a>
  </div>
  <div class="deck">
    <div class="player">
      {#if enabled}
        {#key index}
          <iframe title={'YouTube • '+song.title} src={'https://www.youtube-nocookie.com/embed/'+song.video+'?playsinline=1&autoplay=1'} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe>
        {/key}
      {:else}
        <div class="sleeve">
          <div class="label"><b>PS / 01</b><span>STEREO</span></div>
          <div class="tape"><i></i><img src={base+'/spider.svg'} alt="" /><i></i></div>
          <button class="enable" onclick={()=>enabled=true}><Play size={18} fill="currentColor" /> Enable YouTube &amp; play</button>
          <p>Loading YouTube shares your IP and device data with Google and may set cookies. <a href={base+'/credits/#part-7'}>Privacy</a></p>
        </div>
      {/if}
      <div class="controls">
        <button aria-label="Previous track" onclick={()=>index=(index+tracks.length-1)%tracks.length}><SkipBack /></button>
        <div aria-live="polite"><strong>{song.title}</strong><small>{song.artist}</small></div>
        <button aria-label="Next track" onclick={()=>index=(index+1)%tracks.length}><SkipForward /></button>
      </div>
      <div class="links">
        <a href={'https://www.youtube.com/watch?v='+song.video} target="_blank" rel="noopener">Open on YouTube <ArrowUpRight size={14} /></a>
        {#if enabled}<button onclick={()=>enabled=false}>Disable YouTube</button>{/if}
      </div>
    </div>
    <div class="queue">
      {#each tracks as track,i}
        <button aria-pressed={index===i} onclick={()=>index=i}>
          <span>{number(i)}</span>{track.title}
          {#if index===i}<img src={base+'/spider.svg'} alt="" />{/if}
        </button>
      {/each}
    </div>
  </div>
</section>

<style>
  .deck{display:grid;grid-template-columns:1.28fr 1fr;border:3px solid;margin:0 0 2rem;box-shadow:5px 5px var(--red)}
  .player{background:var(--ink);color:var(--paper);min-width:0;padding:clamp(6px,1vw,18px);display:flex;flex-direction:column;justify-content:center}
  .sleeve,iframe{width:100%;aspect-ratio:16/9;min-height:205px;border:0}
  .sleeve{display:flex;align-items:center;flex-direction:column;justify-content:space-evenly;gap:10px;min-height:270px;padding:12px;background:var(--web) right top/55% auto no-repeat,radial-gradient(#5004 1px,transparent 1.5px) 0 0/5px 5px,var(--red)}
  .label,.links,.controls{display:flex;align-items:center;justify-content:space-between;width:100%;gap:8px}
  .label{font:16px var(--mono);letter-spacing:.12em;border-bottom:3px solid}
  .tape{display:flex;align-items:center;justify-content:space-around;width:70%;max-width:380px;border-radius:90px;background:var(--ink);padding:8px;border:3px solid}
  i{width:24%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,var(--ink) 22%,transparent 23% 43%,var(--paper) 44%),repeating-conic-gradient(var(--paper) 0 16deg,var(--ink) 16deg 60deg)}
  .tape img{width:19%;transform:rotate(14deg)}
  .enable{display:flex;align-items:center;gap:8px;padding:10px 14px;background:var(--paper);color:var(--ink);box-shadow:4px 4px var(--ink);font:bold 18px var(--sans);transform:rotate(-2deg)}
  p{max-width:425px;text-align:center;font:15px/1.35 var(--sans);background:var(--ink);padding:6px}
  a,.links button{text-decoration:underline}
  .controls{text-align:center;padding:12px 0}
  .controls button{padding:10px;border:1px solid}
  strong,small{display:block}
  strong{font:clamp(19px,2vw,30px) var(--display)}
  small{font:15px var(--sans)}
  .links{font:14px var(--sans)}
  .links>*{padding:8px 0}
  .queue{display:grid;grid-template-rows:none;grid-auto-rows:1fr}
  .queue button{display:grid;grid-template-columns:2em 1fr 1.3em;align-items:center;text-align:left;font:clamp(18px,1.9vw,32px) var(--display);padding:5px 3%;min-height:44px;border-bottom:1px solid var(--ink)}
  .queue button:last-child{border:0}
  .queue span{font: .75em var(--mono);color:var(--red)}
  .queue button:hover{background:#ffd748}
  .queue button[aria-pressed=true],.controls button:hover{background:var(--red);color:white}
  .queue button[aria-pressed=true] span{color:inherit}
  .queue img{width:100%}
  @media(max-width:760px){.deck{grid-template-columns:100%}.heading a{font-size:13px}.heading h2{font-size:23px}}
</style>
