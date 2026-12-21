<script lang="ts">
  import {onMount,tick} from 'svelte';
  import {base} from '$app/paths';
  import {Pause,Volume2,VolumeX,X,Play,SkipForward} from '@lucide/svelte';
  import {deck} from '$lib/music.svelte';
  const d=deck();
  type Player={getCurrentTime():number;getDuration():number;seekTo(seconds:number,allow:boolean):void;mute():void;unMute():void;isMuted():boolean;pauseVideo():void;playVideo():void;destroy():void};
  type API={Player:new(el:HTMLIFrameElement,options:object)=>Player};
  const pref='almanac-youtube';
  let remember=$state(false),ready=$state(false),failed=$state(false);
  let frame=$state<HTMLIFrameElement>(), player:Player|undefined;
  let timeout:number, poll:number;
  let blocked=$state(false);
  let position=$state('');
  const label=$derived(!d.enabled?'Music settings':d.muted?'Unmute music':'Mute music');

  // Keep the same iframe mounted so scrolling never reloads the song.
  $effect(()=>{
    const slot=d.slot;
    if(!slot||!d.enabled){position='';return}
    function place(){
      if(!slot)return;
      const r=slot.getBoundingClientRect();
      const width=Math.min(356,r.width-12);
      position=r.top>=4 && r.bottom<=innerHeight-4
        ? 'left:'+(r.left+(r.width-width)/2)+'px;top:'+(r.top+3)+'px;width:'+width+'px;bottom:auto;right:auto'
        : '';
    }
    const resize=new ResizeObserver(place);
    resize.observe(document.body);
    resize.observe(slot);
    window.addEventListener('scroll',place,{passive:true});
    window.addEventListener('resize',place);
    place();
    return ()=>{resize.disconnect();window.removeEventListener('scroll',place);window.removeEventListener('resize',place)};
  });
  function playback(){
    if(!player||!ready)return;
    if(d.playing)player.pauseVideo();
    else {blocked=false;player.playVideo()}
  }
  onMount(()=>{
    try { if(!document.querySelector('dialog[open]') && localStorage.getItem(pref)==='muted'){remember=true;enable(true)} } catch {}
    return ()=>{d.prompt=false;reset()};
  });
  function reset(){
    d.progress=0;d.duration=0;d.seek=()=>{};clearInterval(poll);clearTimeout(timeout);
    player?.destroy(); player=undefined;blocked=false;ready=false;d.playing=false;failed=false;
  }
  function disable(){
    d.enabled=false;remember=false;d.prompt=false;
    try{localStorage.removeItem(pref)}catch{}
  }
  function enable(muted=false){
    d.muted=muted;d.enabled=true;d.prompt=false;

    if(remember)try{localStorage.setItem(pref,'muted')}catch{}
  }
  function toggle(){
    if(!d.enabled){d.prompt=!d.prompt;return}

    d.muted=!d.muted;
    if(ready&&player){if(d.muted)player.mute();else player.unMute()}
  }
  
  $effect(()=>{
    if(!d.enabled)return;
    const id=d.song.video;
    let live=true;
    let observer:IntersectionObserver|undefined;
    const w=window as Window & {YT?:API;onYouTubeIframeAPIReady?:()=>void};
    async function attach(){
      await tick();
      if(!live||!frame||!w.YT?.Player)return;
      player=new w.YT.Player(frame,{events:{
        onReady:({target}:{target:Player})=>{
          if(!live)return;
          clearTimeout(timeout);ready=true;
          if(d.muted)target.mute();else target.unMute();
          if(frame){
            observer=new IntersectionObserver(([entry])=>{
              if(live && entry.intersectionRatio>0.5){
                observer?.disconnect();
                target.playVideo();
              }
            },{threshold:[0.51]});
            observer.observe(frame);
          }
          d.seek=(ratio)=>{if(live&&d.duration>0){target.seekTo(ratio*d.duration,true);d.progress=ratio}};
          poll=window.setInterval(()=>{
            d.muted=target.isMuted();
            d.duration=target.getDuration()||0;
            d.progress=d.duration?Math.min(1,target.getCurrentTime()/d.duration):0;
          },400);
        },
        onStateChange:({data}:{data:number})=>{
          if(!live)return;
          if(data===1)blocked=false;
          d.playing=data===1;
          if(data===0)d.choose(d.index+1);
        },
        onAutoplayBlocked:()=>{if(live)blocked=true},
        onError:()=>{if(live)failed=true}
      }});
    }
    timeout=window.setTimeout(()=>failed=true,15000);
    if(w.YT?.Player)attach();
    else {
      w.onYouTubeIframeAPIReady=attach;
      if(!document.getElementById('youtube-api')){
        const s=document.createElement('script');s.id='youtube-api';
        s.src='https://www.youtube.com/iframe_api';
        s.onerror=()=>{s.remove();if(live)failed=true};
        document.head.appendChild(s);
      }
    }
    return ()=>{live=false;observer?.disconnect();reset()};
  });
</script>
  {#if d.enabled}
    <div class={['dock','video',{docked:!!position}]} style={position} dir="ltr" lang="en">
      <div class="row">
        <button class={['transport',{blocked}]} aria-label={d.playing?'Pause song':'Play song'} disabled={!ready} onclick={playback}>
          {#if d.playing}<Pause size={16} fill="currentColor"/>{:else}<Play size={16} fill="currentColor"/>{/if}
        </button>
        <a href={'https://youtu.be/'+d.song.video} target="_blank" rel="noopener">{failed?"Open on YouTube":blocked?"Tap ▶ to play":d.song.title}</a>
        <button aria-label="Next song" onclick={()=>d.choose(d.index+1)}><SkipForward size={17}/></button>
        <button aria-label="Disable YouTube and clear preference" title="Disable YouTube and clear preference" onclick={disable}><X size={20}/></button>
      </div>
      {#key d.song.video}
        <iframe bind:this={frame} title={'YouTube • '+d.song.title} src={'https://www.youtube-nocookie.com/embed/'+d.song.video+'?enablejsapi=1&controls=0&rel=0&playsinline=1&origin='+encodeURIComponent(location.origin)} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe>
      {/key}

    </div>
  {/if}
<div class="sound" style:--sound-web={'url('+base+'/web.svg)'} dir="ltr" lang="en">
  {#if d.prompt}
    <div class="dock consent">
      <div class="row"><b>{d.song.title}</b><button aria-label="Close" onclick={()=>d.prompt=false}><X/></button></div>
      <p>YouTube receives your IP and device data and may set cookies. <a href={base+'/credits/#part-7'} onclick={()=>d.prompt=false}>Privacy</a></p>
      <label><input type="checkbox" bind:checked={remember}/> Start muted on future visits</label>
      <button class="go" onclick={()=>enable()}><Play size={16}/> Enable YouTube &amp; play</button>
    </div>
  {/if}
  <button class={["switch",{spin:d.playing&&!d.muted}]} title={label} aria-label={label} onclick={toggle}>
    <span class="peek">{d.song.title}<small>{d.song.artist}</small></span>
    <img src={base+'/spider.svg'} alt=""/>
    {#if !d.enabled||d.muted}<VolumeX/>{:else}<Volume2/>{/if}
  </button>
</div>
<style>
  .sound{position:fixed;bottom:max(14px,env(safe-area-inset-bottom));right:14px;z-index:15;display:grid;justify-items:end;gap:8px}
  .switch{border:3px solid black;border-radius:50%;width:52px;height:52px;background:radial-gradient(circle,#cf1717 42%,transparent 44%),var(--sound-web) center/cover,#e72122;color:white;display:grid;place-items:center;box-shadow:2px 2px 0 1px var(--paper),4px 4px black}
  .switch{position:relative;background:repeating-radial-gradient(#121212 0 2px,#444 2px 3px);isolation:isolate}
  .switch img{position:absolute;width:76%;background:var(--red);border-radius:50%;padding:3px}
  .switch.spin img{animation:rotate 3s linear infinite}
  .switch :global(svg){position:absolute;bottom:-5px;right:-6px;background:black;padding:3px;border:1px solid white;border-radius:50%}
  .switch:hover{transform:scale(1.08);color:white}
  .switch:before{content:'';position:absolute;bottom:100%;height:38px;width:1px;background:currentColor;box-shadow:1px 0 black;pointer-events:none}
  .dock+.switch:before,.consent+.switch:before{height:10px}
  @keyframes rotate{to{transform:rotate(360deg)}}
  .peek{position:absolute;bottom:0;right:62px;padding:8px 12px;background:var(--ink);border-left:4px solid var(--red);width:max-content;max-width:210px;font:bold 16px var(--sans);visibility:hidden}
  .peek small{display:block;font-weight:400}
  .switch:hover .peek,.switch:focus-visible .peek{visibility:visible}
  .dock{width:min(320px,calc(100vw - 28px));background:var(--ink);color:var(--paper);border:3px solid var(--ink);box-shadow:4px 4px var(--red);font:16px/1.35 var(--sans)}
  iframe{display:block;width:100%;height:200px;border:none}
  .row,.go{display:flex;align-items:center;gap:8px}
  .row>a,.row>b{margin-right:auto;padding-left:6px}
  .row button{display:grid;place-items:center;width:38px;height:38px}
  .consent{padding:10px}
  label,p{display:block;padding:8px}
  .go{padding:10px;background:var(--red);color:white;font-weight:bold;width:100%;justify-content:center}
  .video{position:fixed;z-index:18;right:max(12px,env(safe-area-inset-right));bottom:max(80px,calc(env(safe-area-inset-bottom) + 66px));width:min(304px,calc(100vw - 24px));font-weight:bold;box-shadow:3px 3px var(--red),0 6px 24px #0004}
  .video.docked{box-shadow:none}
  .video .row{gap:0}
  .video .transport{color:var(--paper);background:var(--red)}
  .video .blocked{background:#ffce32;color:black}
  .video .row a{font-size:15px;text-decoration:none;min-width:0}
  .video .row button{flex:none}
  .video iframe{background:black}
  @media(max-width:600px){.video:not(.docked){width:min(236px,calc(100vw - 26px))}}
  @media(max-height:350px){.video:not(.docked){bottom:5px;right:80px;width:220px}}
  @media print{.video{display:none}}
  .video .row a{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}


  @media print{.sound{display:none}}
</style>
