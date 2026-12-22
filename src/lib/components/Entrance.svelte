<script lang="ts">
  import {dev} from '$app/environment';
  import Multiverse from './Multiverse.svelte';
  import {onMount,tick} from 'svelte';
  import {base} from '$app/paths';
  import {Volume2,VolumeX,ArrowRight,Disc3,Globe,ChevronDown} from '@lucide/svelte';
  import {deck} from '$lib/music.svelte';
  import {languages} from '$lib/catalog';
  import {language} from '$lib/language.svelte';

  const d=deck(), lang=language();
  const t=$derived(lang.words);
  let gate:HTMLDialogElement;
  let opening=$state(false);
  let timer:ReturnType<typeof setTimeout>;
  let bookHeight=$state(0);
  let coverNumber=$state(0);

  let theme:HTMLAudioElement;
  let blocked=$state(false);
  const soundLabel=$derived(blocked?t.play:d.muted?t.unmute:t.mute);

  // The audio lives outside the keyed cover so closing it never cuts a bar short.
  function playTheme(){
    blocked=false;
    d.introActive=true;
    theme.play().catch(()=>{
      if(!theme.paused)return;
      blocked=true;
      d.introActive=false;
    });
  }
  function toggleTheme(){
    if(blocked || theme.paused){
      d.muted=false;
      theme.muted=false;
      playTheme();
    }else{
      d.muted=!d.muted;
      theme.muted=d.muted;
    }
  }
  $effect(()=>{const muted=d.muted; if(theme)theme.muted=muted});
  function retry(){
    if(gate.open && !opening && blocked && !d.muted)playTheme();
  }

  async function show(){
    clearTimeout(timer);
    // Keep the privacy notice linked from the cover directly accessible.
    if(location.pathname===base+'/credits/' && location.hash==='#part-7'){
      d.entered=true;
      return;
    }
    d.entered=false;
    d.enabled=false;
    d.muted=false;
    d.prompt=false;
    d.pickHour(new Date().getHours());
    opening=false;
    if(gate.open)coverNumber++;
    await tick();
    if(!gate?.isConnected || !navigator.onLine)return;
    delete document.documentElement.dataset.cover;
    if(!gate.open)gate.showModal();
    theme.currentTime=0;
    theme.loop=true;
    theme.muted=false;
    playTheme();
  }
  onMount(()=>{
    if(!navigator.onLine){delete document.documentElement.dataset.cover;return;}
    theme=new Audio();
    theme.preload='none';
    theme.src=base+'/entrance.mp3';
    theme.onended=theme.onerror=()=>{d.introActive=false};
    window.addEventListener('click',retry);
    void show();
    const restore=(event:PageTransitionEvent)=>{if(event.persisted)void show()};
    window.addEventListener('pageshow',restore);
    return ()=>{theme.pause();window.removeEventListener('click',retry);clearTimeout(timer);window.removeEventListener('pageshow',restore)};
  });
  function enter(){
    if(opening)return;
    opening=true;
    theme.loop=false;
    if(theme.paused && !d.muted)playTheme();
    const finish=()=>{
      gate.close();
      d.entered=true;
      d.enabled=true;
    };
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish();
    else timer=setTimeout(finish,490);
  }
</script>

<dialog bind:this={gate} aria-label={t.enter} dir="ltr" lang={lang.tag}
  class={{opening}} oncancel={(e)=>{e.preventDefault();enter()}}>
  <Multiverse earth={t.earth} {bookHeight} />
  {#key coverNumber}
    <div class="book" bind:offsetHeight={bookHeight}>
      <div class="edition">
        <img src={base+'/mark.svg'} alt=""/>
        <bdi>{t.earth}</bdi><b>#01</b>
        <label>
          <Globe size={16}/><span dir="auto">{lang.info.name}</span><ChevronDown size={14}/>
          <select aria-label={t.language} value={lang.code} onchange={e=>lang.select(e.currentTarget.value)}>
            {#each languages as option}
              <option value={option.code} lang={option.code==='bj'?'bho':option.code} dir={option.rtl?'rtl':'ltr'}>{option.name}</option>
            {/each}
          </select>
        </label>
      </div>
      <img class="title" src={base+'/almanac.svg'} alt="Parth’s Almanac" />
      <div class="panel">
        <svg viewBox="679 75 737 531" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {#if dev}
          <image id="issueInk" href={base+'/images/cover.webp'} width="1536" height="1024"/>
          {:else}
          <image id="issueInk" href={base+'/images/issue.webp'} x="645" y="54" width="805" height="573"/>
          {/if}
          <defs>
            <clipPath id="issueCuts">
              <path d="M690 166H1220V179H690ZM771 246L1230 217V240L771 269ZM728 333H1165V343H728ZM904 420H1311V433H904Z"/>
            </clipPath>
            <clipPath id="issueEcho">
              <path d="M758 123H1148V135H758ZM714 211H1184V217H714ZM780 293H1260V320H780ZM766 365H1115V375H766Z"/>
            </clipPath>
          </defs>
          <g class="glitch">
            <g clip-path="url(#issueCuts)"><use href="#issueInk" x="-19" style="filter:sepia(1) saturate(5.6) hue-rotate(285deg)"/></g>
            <g clip-path="url(#issueEcho)"><use href="#issueInk" x="17" style="filter:sepia(1) saturate(5.6) hue-rotate(155deg)"/></g>
            <path fill="#269fd9" d="M720 218h178v4H720zM921 351h164v4H921z"/>
            <path fill="#dc3570" d="M865 144h63v5h-63zM787 323h57v5h-57z"/>
          </g>
        </svg>
        <div class="shout" dir="auto">{t.shimla}</div>
        <button class="theme" aria-label={soundLabel} title={soundLabel} onclick={toggleTheme}>
          <img src={base+'/spider.svg'} alt=""/>
          {#if blocked || d.muted}<VolumeX size={25}/>{:else}<Volume2 size={25}/>{/if}
        </button>
        <i aria-hidden="true"></i>
      </div>
      <div class="track"><Disc3 size={18}/><div><b>{d.song.title}</b> · {d.song.artist}</div></div>
      <button onclick={enter} dir={lang.info.rtl?'rtl':'ltr'}>{t.enter}<ArrowRight size={21}/></button>
      <p dir={lang.info.rtl?'rtl':'ltr'}>{t.music_notice} <a href={base+'/credits/#part-7'} target="_blank" rel="noopener">{t.privacy}</a></p>
    </div>
  {/key}
</dialog>
<style>
  dialog{--paper:#fcf5e9;--ink:#0a0908;--sans:'Roboto Condensed',Arial,sans-serif;--display:'Anton',Impact,sans-serif;--mono:'IBM Plex Mono',monospace;box-sizing:border-box;font-family:var(--sans);position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;padding:24px 0;border:0;color:var(--ink);background:radial-gradient(#ffffff16 1px,transparent 1.4px) 0 0/6px 6px,radial-gradient(ellipse at center,#38222b,#100f14 70%);perspective:1500px;overflow:auto}
  :global(html[data-cover="pending"]) dialog:not([open]){display:flex;z-index:50;pointer-events:none}
  dialog[open]{display:flex}
  dialog::backdrop{background:#100f14}
  .book{position:relative;width:min(89vw,62svh,570px);min-width:min(310px,90vw);margin:auto;padding:clamp(9px,1.6vh,16px);background:linear-gradient(90deg,#0003,transparent 1.5%,#0002 2%,transparent 3%),var(--newsprint),var(--paper);box-shadow:0 0 0 3px black,4px 4px #faf0df,7px 7px black,10px 10px #df2624,20px 25px 50px #000b;transform:rotate(-2deg);transform-origin:left center;container-type:inline-size}
  .edition,.track,button,label{display:flex;align-items:center;gap:2cqw}
  .edition{font:bold clamp(12px,3.45cqw,19px) var(--mono);border-block:2px solid;min-height:40px}
  .edition bdi{text-transform:uppercase}
  .edition img{width:8cqw;aspect-ratio:1}
  .edition b{background:black;color:white;padding:1cqw}
  label{position:relative;margin-left:auto;font:600 clamp(13px,3.5cqw,18px) var(--sans);min-height:38px;gap:1cqw;max-width:44%}
  label:focus-within{outline:2px solid var(--red)}
  label span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  select{position:absolute;inset:0;width:100%;height:100%;opacity:0}
  .title{display:block;width:100%;aspect-ratio:501/66;margin:2.8cqw 0}
  .panel{position:relative;border:3px solid;overflow:hidden}
  .theme{position:absolute;top:9px;right:10px;width:46px;height:46px;min-height:0;border-radius:50%;padding:5px;background:#ffce32;border:3px solid #100e0d;box-shadow:2px 2px #111,-2px -1px #00e3ef}
  .theme img{width:100%}
  .theme :global(svg){position:absolute;right:-7px;bottom:-5px;border-radius:50%;background:#111;color:white;padding:3px;border:1px solid white}
  .theme:focus-visible{outline:3px solid white;outline-offset:3px}
  .panel svg{display:block;width:100%}
  .shout{position:absolute;bottom:6%;left:4%;background:#ffce32;font:italic 4.3cqw/1.15 var(--display);padding:1.4cqw 3cqw;border:2px solid;box-shadow:3px 3px;transform:rotate(-5deg);max-width:58%;text-transform:uppercase;text-wrap:balance}
  dialog:not([lang="en"]) .shout{font:italic 700 4.3cqw/1.3 var(--sans)}
  i{position:absolute;bottom:0;right:0;background:repeating-linear-gradient(90deg,black 0 1px,white 1px 3px,black 3px 6px,white 6px 7px,black 7px 9px,white 9px 12px);border:4px solid white;width:18%;height:10%}
  .track{padding:2.4cqw 0;font:clamp(13px,3.25cqw,16px)/1.2 var(--sans)}
  .track :global(svg){color:var(--red)}
  button{justify-content:center;width:100%;min-height:46px;padding:2cqw;font:bold clamp(16px,4.4cqw,23px)/1.25 var(--sans);border:2px solid black;background:#c81721;color:white;box-shadow:2px 2px black}
  button[dir="rtl"] :global(svg){transform:rotate(180deg)}
  button:hover{background:#ffce32;color:black;transform:translateY(-2px)}
  button:focus-visible{outline:3px solid #ffce32;outline-offset:-5px}
  p{margin-top:3cqw;font:clamp(12px,2.9cqw,14px)/1.3 var(--sans)}
  a{text-decoration:underline}
  .glitch{opacity:0}
  dialog[open] .glitch{animation:rift 5.7s steps(1,end) infinite}
  dialog[open] .title{animation:misprint 5.7s steps(1,end) infinite}
  .opening .book{animation:turn .49s ease-in forwards}
  dialog.opening .glitch{animation:rift .45s steps(1,end) both}
  .opening{z-index:16;pointer-events:none;animation:fade .49s forwards}
  .opening::backdrop{background:transparent}
  @keyframes rift{
    0%,4%,6%,49%,52%,100%{opacity:0}
    1%,50%{opacity:.8;transform:translateX(-6px)}
    2.6%,51%{opacity:.6;transform:translate(9px,-2px)}
    5%{opacity:.45;transform:translateX(3px)}
  }
  @keyframes misprint{
    0%,2%,5%,51%,100%{filter:none;transform:none}
    1%,50%{filter:drop-shadow(3px 0 #31b3cc) drop-shadow(-3px 0 #de427a);transform:translateX(-2px)}
    3.5%{filter:drop-shadow(-2px 0 #e1535e);transform:translateX(1px)}
  }
  @keyframes turn{30%{transform:rotate(0) scale(1.04);filter:drop-shadow(6px 0 #26d9d9) drop-shadow(-6px 0 #d92685)}100%{transform:rotateY(-105deg)}}
  @keyframes fade{60%{opacity:1}100%{opacity:0}}
  @media(max-width:700px){dialog{overflow-x:hidden}}
</style>
