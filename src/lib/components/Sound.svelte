<script lang="ts">
  import {onMount,tick} from 'svelte';
  import {base} from '$app/paths';
  import {Pause,Volume2,VolumeX,X,Play} from '@lucide/svelte';
  import {deck} from '$lib/music.svelte';
  const d=deck();
  type Player={getCurrentTime():number;getDuration():number;seekTo(seconds:number,allow:boolean):void;mute():void;unMute():void;isMuted():boolean;pauseVideo():void;playVideo():void;destroy():void};
  type API={Player:new(el:HTMLIFrameElement,options:object)=>Player};
  import {language} from '$lib/language.svelte';
  const lang=language();
  const t=$derived(lang.words);
  let targetArea=$state<HTMLDivElement>();
  let loaded=$state(false);
  let ready=$state(false),failed=$state(false);
  let frame=$state<HTMLIFrameElement>(), player:Player|undefined;
  let timeout:number, poll:number;
  let blocked=$state(false);

  const label=$derived(!d.enabled?'Music settings':d.muted?t.unmute:t.mute);

  function playback(){
    if(!player||!ready)return;
    if(d.playing)player.pauseVideo();
    else {blocked=false;player.playVideo()}
  }
  onMount(()=>{

    d.disable=disable;
    return ()=>{d.disable=()=>{};d.prompt=false;reset()};
  });
  function reset(){
    d.progress=0;d.duration=0;d.seek=()=>{};clearInterval(poll);clearTimeout(timeout);
    player?.destroy(); player=undefined;blocked=false;ready=false;d.playing=false;failed=false;
  }
  function disable(){
    d.enabled=false;loaded=false;d.prompt=false;

  }
  function enable(){
    d.muted=false;d.enabled=true;d.prompt=false;

    tick().then(()=>targetArea?.scrollIntoView({block:'center'}));

  }
  function toggle(){
    if(!d.enabled){d.prompt=!d.prompt;return}

    d.muted=!d.muted;
    if(ready&&player){if(d.muted)player.mute();else player.unMute()}
  }
  
  $effect(()=>{
    if(d.introActive||!d.entered||!d.enabled||!targetArea||loaded)return;
    const visibility=new IntersectionObserver(([entry])=>{
      if(entry.intersectionRatio>.5)loaded=true;
    },{threshold:[.51]});
    visibility.observe(targetArea);
    return ()=>visibility.disconnect();
  });
  $effect(()=>{
    if(!d.enabled||!loaded)return;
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
    <div class="dock video" id="mixtape-video" bind:this={targetArea} dir="ltr" lang={lang.tag}>
      <div class="row">
        <button class={['transport',{blocked}]} aria-label={d.playing?t.pause:t.play} disabled={!ready} onclick={playback}>
          {#if d.playing}<Pause size={16} fill="currentColor"/>{:else}<Play size={16} fill="currentColor"/>{/if}
        </button>
        {#if failed}<a href={'https://youtu.be/'+d.song.video} target="_blank" rel="noopener">Open on YouTube</a>{/if}
      </div>
      {#if loaded}{#key d.song.video}
        <iframe bind:this={frame} title={'YouTube • '+d.song.title} src={'https://www.youtube-nocookie.com/embed/'+d.song.video+'?enablejsapi=1&controls=0&rel=0&playsinline=1&origin='+encodeURIComponent(location.origin)} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe>
      {/key}{:else}<div class="waiting" aria-hidden="true"><img src={base+'/spider.svg'} alt="" /></div>{/if}

    </div>
  {/if}
<div class="sound" style:--sound-web={'url('+base+'/web.svg)'} dir="ltr" lang="en">
  {#if d.prompt}
    <div class="dock consent">
      <div class="row"><b>{d.song.title}</b><button aria-label="Close" onclick={()=>d.prompt=false}><X/></button></div>
      <p>YouTube receives your IP and device data and may set cookies. <a href={base+'/credits/#part-7'} onclick={()=>d.prompt=false}>Privacy</a></p>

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
  p{display:block;padding:8px}
  .go{padding:10px;background:var(--red);color:white;font-weight:bold;width:100%;justify-content:center}
  .waiting{height:200px;display:grid;place-items:center}
  .waiting img{width:40px}
  .video{width:100%;padding:0 6px 6px;border:0;box-shadow:none;font-weight:bold}
  .video iframe,.video .row{max-width:356px;margin:auto}
  .video .row{justify-content:center;padding:4px 0}
  .video .row button{width:58px;height:44px}
  .video .transport{color:var(--paper);background:var(--red)}
  .video .blocked{outline:2px solid var(--paper);outline-offset:-4px}
  .video .row a{font-size:15px;text-decoration:none;min-width:0}
  .video .row button{flex:none}
  .video iframe{background:black}
  @media print{.video{display:none}}
  .video .row a{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}


  @media(max-width:800px){.sound{top:12px;bottom:auto;right:5vw}.switch{width:35px;height:35px}.switch :global(svg){width:19px;height:19px}.switch:before{display:none}:global(html[dir=rtl]) .sound{left:5vw;right:auto}.peek{display:none}}
  @media print{.sound{display:none}}
</style>
