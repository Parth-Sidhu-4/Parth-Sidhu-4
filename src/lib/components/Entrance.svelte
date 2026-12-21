<script lang="ts">
  import {onMount,tick} from 'svelte';
  import {base} from '$app/paths';
  import {Volume2,VolumeX,ArrowRight,Disc3} from '@lucide/svelte';
  import {deck} from '$lib/music.svelte';
  const d=deck();
  let gate:HTMLDialogElement;
  let opening=$state(false);
  onMount(()=>{
    d.pickHour(new Date().getHours());
    try{if(sessionStorage.getItem('issue-open'))return}catch{}
    if(location.pathname!==base+'/'||location.hash||location.search)return;
    gate.showModal();
  });
  function enter(sound:boolean){
    if(opening)return;
    opening=true;
    try{
      sessionStorage.setItem('issue-open','1');
      if(!sound)localStorage.removeItem('almanac-youtube');
    }catch{}
    if(sound){

      d.muted=false;
      d.enabled=true;
    }
    const finish=async ()=>{
      gate.close();
      if(sound){
        await tick();
        document.getElementById('mixtape-video')?.scrollIntoView({behavior:'instant',block:'center'});
      }
    };
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish();
    else setTimeout(finish,490);
  }
</script>

<dialog bind:this={gate} aria-label="Open Parth’s Almanac" dir="ltr" lang="en"
  class={{opening}} oncancel={(e)=>{e.preventDefault();enter(false)}}>
  <img class="web" src={base+'/web.svg'} alt="" />
  <img class="web opposite" src={base+'/web.svg'} alt="" />
  <div class="book">
    <div class="edition"><img src={base+'/mark.svg'} alt=""/>PARTH SIDHU <span>VOL. 01</span><b>NO. 01</b></div>
    <img class="title" src={base+'/almanac.svg'} alt="Parth’s Almanac" />
    <div class="panel">
      <svg viewBox="679 75 737 531" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <image href={base+'/images/cover.webp'} width="1536" height="1024"/>
      </svg>
      <div class="shout">FROM THE HILLS<br/>OF SHIMLA!</div>
      <i aria-hidden="true"></i>
    </div>
    <div class="track"><Disc3 size={18}/><div><b>{d.song.title}</b> · {d.song.artist}</div></div>
    <div class="actions">
      <button onclick={()=>enter(true)}><Volume2 size={20}/> Enter with sound <ArrowRight size={20}/></button>
      <button onclick={()=>enter(false)}><VolumeX size={18}/> Enter silently</button>
    </div>
    <p>Sound opens the mixtape. YouTube shares device and IP data and may set cookies. <a href={base+'/credits/#part-7'} target="_blank" rel="noopener">Privacy</a></p>
  </div>
</dialog>
<style>
  dialog{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;padding:24px 0;border:0;color:var(--ink);background:radial-gradient(#ffffff16 1px,transparent 1.4px) 0 0/6px 6px,radial-gradient(ellipse at center,#38222b,#100f14 70%);perspective:1500px;overflow:auto}
  dialog[open]{display:flex}
  dialog::backdrop{background:#100f14}
  .web{position:absolute;top:0;left:0;width:min(47vw,65vh);opacity:.23;filter:invert(1);pointer-events:none}
  .opposite{inset:auto 0 0 auto;transform:rotate(180deg)}
  .book{position:relative;width:min(90vw,62svh,570px);min-width:min(310px,92vw);margin:auto;padding:clamp(9px,1.6vh,16px);background:linear-gradient(90deg,#0003,transparent 1.5%,#0002 2%,transparent 3%),var(--paper);box-shadow:0 0 0 3px black,4px 4px #faf0df,7px 7px black,10px 10px #df2624,20px 25px 50px #000b;transform:rotate(-2deg);transform-origin:left center;container-type:inline-size}
  .edition,.track,button,.actions{display:flex;align-items:center;gap:2cqw}
  .edition{font:bold 3.1cqw var(--mono);letter-spacing:.08em;border-block:2px solid}
  .edition img{width:8cqw}
  .edition span{margin-left:auto}
  .edition b{background:black;color:white;padding:1.4cqw}
  .title{display:block;width:100%;margin:2.8cqw 0}
  .panel{position:relative;border:3px solid;overflow:hidden}
  svg{display:block;width:100%}
  .shout{position:absolute;bottom:5%;left:4%;background:#ffce32;font:italic 4.3cqw/1.1 var(--display);padding:1.4cqw 3cqw;border:2px solid;box-shadow:3px 3px;transform:rotate(-5deg)}
  i{position:absolute;bottom:0;right:0;background:repeating-linear-gradient(90deg,black 0 1px,white 1px 3px,black 3px 6px,white 6px 7px,black 7px 9px,white 9px 12px);border:4px solid white;width:18%;height:10%}
  .track{padding:2.4cqw 0;font:clamp(13px,3.25cqw,16px)/1.2 var(--sans)}
  .track :global(svg){color:var(--red)}
  button{justify-content:center;flex:1;min-height:46px;padding:2cqw 0;font:bold clamp(14px,4cqw,22px) var(--sans);border:2px solid black;background:var(--paper);box-shadow:2px 2px black}
  button:first-child{flex:1.45;background:#c81721;color:white}
  button:hover{background:#ffce32;color:black;transform:translateY(-2px)}
  button:focus-visible{outline:3px solid #ffce32;outline-offset:-5px}
  button:focus:not(:focus-visible){outline:none}
  p{margin-top:3cqw;font:clamp(12px,2.9cqw,14px)/1.25 var(--sans)}
  a{text-decoration:underline}
  .opening .book{animation:turn .49s ease-in forwards}
  .opening{z-index:16;pointer-events:none;animation:fade .49s forwards}
  .opening::backdrop{background:transparent}
  @keyframes turn{30%{transform:rotate(0) scale(1.04);filter:drop-shadow(6px 0 cyan) drop-shadow(-6px 0 #f08)}100%{transform:rotateY(-105deg)}}
  @keyframes fade{60%{opacity:1}100%{opacity:0}}
  @media(max-width:370px){button:first-child :global(svg:last-child){display:none}}
</style>
