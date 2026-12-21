<script lang="ts">
  import {base} from '$app/paths';
  import {Disc3,SkipBack,SkipForward,ArrowUpRight,Play} from '@lucide/svelte';
  import {tracks} from '$lib/data/music.json';
  import Sound from './Sound.svelte';
  import {deck} from '$lib/music.svelte';
  const d=deck();
  const number=(i:number)=>String(i+1).padStart(2,'0');
  let pivot:HTMLDivElement;
  let dragging=$state(false), draft=$state(0);
  const ratio=$derived(dragging?draft:d.progress);
  const clock=(n:number)=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
  function move(e:PointerEvent){
    if(!dragging)return;
    const r=pivot.getBoundingClientRect();
    const angle=Math.atan2(r.left+r.width/2-e.clientX,e.clientY-r.top-r.height/2)*180/Math.PI;
    draft=Math.max(0,Math.min(1,(angle-19)/25));
  }
  function adjust(e:KeyboardEvent){
    const step=5/d.duration;
    const map:Record<string,number>={ArrowLeft:ratio-step,ArrowDown:ratio-step,ArrowRight:ratio+step,ArrowUp:ratio+step,Home:0,End:1};
    if(e.key in map){e.preventDefault();d.seek(Math.max(0,Math.min(1,map[e.key])))}
  }
</script>

<section id="mixtape" class="block" dir="ltr" lang="en">
  <div class="heading">
    <h2><Disc3 />Parth’s mixtape</h2>
    <a class="line-link" href={base+'/credits/#part-5'}>Music credits <ArrowUpRight /></a>
  </div>
  <div class="deck">
    <div class="player">
      <div class="sleeve" style:--accent={d.song.color}>
        <div class="label"><b>PS / {number(d.index)}</b><span>33⅓ RPM</span></div>
        <div class="table">
        <button aria-label={d.enabled?'Next song':'Enable music'} class={['vinyl',{playing:d.playing}]} onclick={()=>d.enabled?d.choose(d.index+1):d.prompt=true}>
          <img src={base+'/spider.svg'} alt="" />
        </button>
          <div class="pivot" bind:this={pivot}>
            <div class="arm" style:transform={'rotate('+(dragging||d.duration?19+25*ratio:5)+'deg)'}
              role="slider" tabindex={d.duration?0:-1} aria-label="Tonearm, seek through song" aria-disabled={!d.duration}
              aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(ratio*100)} aria-valuetext={clock(ratio*d.duration)}
              onpointerdown={e=>{if(!d.duration)return;e.currentTarget.setPointerCapture(e.pointerId);dragging=true;move(e)}}
              onpointermove={move} onpointerup={()=>{if(dragging)d.seek(draft);dragging=false}}
              onpointercancel={()=>dragging=false} onkeydown={adjust}><i></i></div>
          </div>
        </div>
        {#if d.duration}<div class="time">{clock(ratio*d.duration)} / {clock(d.duration)}</div>{/if}
        {#if !d.enabled}<button class="enable" onclick={()=>d.prompt=true}><Play size={16} fill="currentColor" /> Play on YouTube</button>{/if}
      </div>
      <div class="controls">
        <button aria-label="Previous track" onclick={()=>d.choose(d.index-1)}><SkipBack /></button>
        <div aria-live="polite"><strong>{d.song.title}</strong><small>{d.song.artist}</small></div>
        <button aria-label="Next track" onclick={()=>d.choose(d.index+1)}><SkipForward /></button>
      </div>
      <div class="links">
        {#if d.enabled}<button onclick={()=>d.disable()}>Disable YouTube</button>{/if}
        <a href={'https://www.youtube.com/watch?v='+d.song.video} target="_blank" rel="noopener">Open on YouTube <ArrowUpRight size={14} /></a>
        
      </div>
    </div>
    <div class="playlist">
    <div class="queue">
      {#each tracks as track,i}
        <button aria-pressed={d.index===i} onclick={()=>d.choose(i)}>
          <span>{number(i)}</span><div>{track.title}<small>{track.artist}</small></div>
          {#if d.index===i}<img src={base+'/spider.svg'} alt="" />{/if}
        </button>
      {/each}
    </div>
    <Sound />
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
  .table{width:min(100%,400px);position:relative}
  .pivot{position:absolute;top:7%;right:4%;width:10%;aspect-ratio:1;border-radius:50%;background:radial-gradient(black 18%,silver 20%,#555 50%,black 55%);box-shadow:2px 3px 2px #0007}
  .arm{position:absolute;top:50%;width:100%;height:535%;transform-origin:50% 0;touch-action:none;cursor:grab;filter:drop-shadow(4px 4px 2px #0007)}
  .arm:active{cursor:grabbing}
  .arm:before{content:'';display:block;margin:auto;height:94%;width:20%;background:linear-gradient(90deg,#444,white,#555);border:1px solid black}
  .arm i{position:absolute;bottom:0;left:15%;width:60%;height:18%;background:linear-gradient(90deg,#111,#444,#111);border:2px solid black;border-bottom:5px solid var(--accent);transform:rotate(16deg)}
  .time{font:14px var(--mono);background:black;padding:4px 12px}
  .vinyl{display:grid;place-items:center;width:83%;aspect-ratio:1;border-radius:50%;border:5px solid black;box-shadow:5px 6px #180101aa,0 0 0 2px var(--paper);background:repeating-radial-gradient(circle,#fff1 0 1px,transparent 1px 4px),conic-gradient(#101010,#666 40deg,#111 70deg,#050505 180deg,#555 220deg,#111 250deg,#101010);animation:spin 4s linear infinite paused}
  .vinyl.playing{animation-play-state:running}
  .vinyl img{width:42%;padding:5%;border:3px solid black;border-radius:50%;background:var(--web) center/cover,var(--accent)}
  @keyframes spin{to{transform:rotate(1turn)}}
  .enable{display:flex;align-items:center;gap:8px;padding:10px 14px;background:var(--paper);color:var(--ink);box-shadow:4px 4px var(--ink);font:bold 18px var(--sans);transform:rotate(-2deg)}
  .controls{text-align:center;padding:12px 0}
  .controls button{padding:10px;border:1px solid}
  strong,small{display:block}
  strong{font:clamp(17px,1.45vw,21px) var(--display)}
  small{font:14px/1.2 var(--sans);margin-top:2px}
  .links{font:14px var(--sans)}
  .links>*{padding:8px 0}
  .playlist{min-width:0;display:flex;flex-direction:column}
  .queue{flex:1;display:grid;grid-template-rows:none;grid-auto-rows:1fr}
  .queue button{display:grid;grid-template-columns:2em 1fr 1.3em;align-items:center;text-align:left;font:clamp(16px,1.35vw,20px) var(--display);padding:5px 3%;min-height:54px;border-bottom:1px solid var(--ink)}
  .queue button:last-child{border:0}
  .queue span{font: .75em var(--mono);color:var(--red)}
  .queue button:hover{background:#ffd748}
  .queue button[aria-pressed=true],.controls button:hover{background:var(--red);color:white}
  .queue button[aria-pressed=true] span{color:inherit}
  .queue img{width:100%}
  @media(max-width:760px){.deck{grid-template-columns:100%}.heading a{font-size:13px}.heading h2{font-size:23px}}
</style>
