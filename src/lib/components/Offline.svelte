<script lang="ts">
  import '../../style.css';
  import {base} from '$app/paths';
  import {onMount} from 'svelte';
  import {WifiOff,RefreshCw} from '@lucide/svelte';
  import Multiverse from './Multiverse.svelte';
  import {language} from '$lib/language.svelte';
  import copy from '$lib/offline.json';
  let {resume}:{resume?:()=>void}=$props();
  const lang=language();
  const words=$derived(copy[lang.code as keyof typeof copy] ?? copy.en);
  let height=$state(0), busy=$state(false), failed=$state(false);
  let box:HTMLDialogElement;
  let controller:AbortController | undefined;
  async function check(){
    if(busy)return;
    busy=true;
    failed=false;
    controller=new AbortController();
    const timeout=setTimeout(()=>controller?.abort(),5000);
    try{
      const response=await fetch(base+'/mark.svg?connection=1',{cache:'no-store',redirect:'error',signal:controller.signal});
      if(!response.ok || !response.headers.get('content-type')?.includes('image/svg'))throw Error();
      if(resume)resume();
      else if(location.pathname===base+'/offline/')location.replace(base+'/');
      else location.reload();
    } catch {failed=true}
    finally {clearTimeout(timeout);busy=false}
  }
  onMount(()=>{
    box.showModal();
    // Firefox can update navigator.onLine without emitting an online event.
    // Poll the local flag only. Never issue recurring network requests.
    let offline=!navigator.onLine;
    const connected=()=>{offline=false;void check()};
    const monitor=setInterval(()=>{
      if(!navigator.onLine)offline=true;
      else if(offline)connected();
    },1000);
    window.addEventListener('online',connected);
    // A connection can return between receiving fallback HTML and hydration.
    if(navigator.onLine && location.pathname!==base+'/offline/'){
      try{
        const last=Number(sessionStorage.getItem('almanacRetry'));
        if(Date.now()-last>15000){
          sessionStorage.setItem('almanacRetry',String(Date.now()));
          void check();
        }
      }catch{}
    }
    return ()=>{controller?.abort();clearInterval(monitor);window.removeEventListener('online',connected);box.close()};
  });
</script>
<dialog bind:this={box} aria-labelledby="blackout" lang={lang.tag} dir="ltr" oncancel={(e)=>e.preventDefault()}>
  <Multiverse earth={lang.words.earth} bookHeight={height}/>
  <article bind:offsetHeight={height} dir={lang.info.rtl?'rtl':'ltr'}>
    <header dir="ltr"><img src={base+'/mark.svg'} alt=""/><img src={base+'/almanac.svg'} alt="Parth’s Almanac"/><b>#Ø</b></header>
    <div class={["sky",{busy}]}>
      <div class="planet" aria-hidden="true">
        <img src={base+'/earth-1218.svg'} alt=""/>
        <img class="tear amber" src={base+'/earth-1218.svg'} alt=""/>
        <img class="tear violet" src={base+'/earth-1218.svg'} alt=""/>
      </div>
      <svg aria-hidden="true" viewBox="0 0 400 200" fill="none" stroke="#e8dfce">
        <path d="M-10 15 Q44 66 135 95l-11 -15m11 15-18 3M410 185Q340 170 265 111l6 16m-6-16 17-2" stroke-width="2"/>
        <path d="M-10 25Q44 68 125 92M410 172Q340 163 270 116"/>
        <path d="M145 88l7-9m-5 22 10 4m93-7-9-6m9 23-9 6" stroke="#ffd23a" stroke-width="3"/>
      </svg>
      <WifiOff size={24} strokeWidth={2.6}/>
      <strong>{lang.words.earth}</strong>
    </div>
    <h1 id="blackout" aria-live="polite">{failed?words[3]:words[0]}</h1>
    <p>{words[1]}</p>
    <button onclick={check} disabled={busy} aria-busy={busy}><RefreshCw size={20}/>{words[2]}</button>
  </article>
</dialog>
<style>
  dialog{
    --sans:'Roboto Condensed',Arial,sans-serif;
    --display:'Anton',Impact,'Arial Black',sans-serif;
    color-scheme:light;font-family:var(--sans);box-sizing:border-box;overflow-x:hidden;
    position:fixed;inset:0;margin:0;width:100%;max-width:none;height:100dvh;max-height:none;border:none;padding:0;background:#100d16;color:#120e13;overflow:auto}
  dialog[open]{display:flex;align-items:safe center;justify-content:center}
  dialog::backdrop{background:#100d16}
  article{position:relative;transform:rotate(-1.6deg);width:min(86vw,450px);padding:clamp(12px,2vw,20px);background:var(--newsprint),#fcf5e9;color:#100d16;border:3px solid;box-shadow:4px 4px #fcf5e9,7px 7px black,10px 10px #d42020;margin:24px 0;text-align:center;box-sizing:border-box}
  header{display:flex;align-items:center;justify-content:space-between;border-block:2px solid;padding:7px 0;margin-bottom:10px}
  header img:first-child{width:10%}img+img{width:74%}b{background:#100e12;color:white;padding:4px;font:700 16px monospace}
  .sky{position:relative;aspect-ratio:2;display:grid;place-items:center;color:#fff6e4;background:radial-gradient(#fff2 1px,transparent 1px) 0 0/5px 5px,linear-gradient(130deg,#262033,#090810);overflow:hidden;border:2px solid black}
  .planet{position:absolute;height:85%;aspect-ratio:1;border-radius:50%;border:2px solid #75707e;background:#13121a;overflow:hidden;outline:1px dashed #aaa8;outline-offset:7px}
  .sky :global(svg){position:absolute;filter:drop-shadow(2px 2px black)}
  .sky :global(svg:first-of-type){width:100%}
  .sky :global(svg:last-of-type){top:9%;right:5%}
  strong{position:absolute;bottom:8%;left:4%;color:#100e17;background:#ffd43a;transform:rotate(-4deg);padding:1px .52em;font:700 clamp(12px,4vw,19px)/1.3 var(--sans);text-transform:uppercase;border:2px solid #080713;box-shadow:2px 2px #080713,3px 3px #ffd43a}
  strong:lang(en){font:italic 400 clamp(12px,4vw,20px)/1.36 var(--display);letter-spacing:.035em}
  h1{color:#100d16;font:800 clamp(24px,5vw,38px)/1.25 var(--sans);margin:12px 0 4px;overflow-wrap:anywhere}
  h1:lang(en){font:italic 400 clamp(32px,6vw,48px)/1.2 var(--display);text-transform:uppercase;text-shadow:2px 2px #f24339}
  p{color:#100d16;margin:6px auto 14px;max-width:33ch;font:500 clamp(17px,2vw,20px)/1.4 var(--sans)}
  button{box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;background:#bd1420;color:white;width:100%;border:2px solid black;min-height:48px;padding:8px;font:700 20px/1.3 var(--sans)}
  button:focus-visible{outline:3px solid black;outline-offset:2px}
  .planet img{position:absolute;inset:0;width:100%;height:100%}
  .tear{display:none;mix-blend-mode:screen}
  @media(prefers-reduced-motion:no-preference){
    .tear{display:block;animation:dropout 3.7s steps(1,end) infinite}
    .amber{filter:grayscale(1) brightness(2) sepia(1) saturate(3);--shift:8%}
    .violet{filter:grayscale(1) brightness(2) sepia(1) saturate(4) hue-rotate(210deg);--shift:-7%;animation-delay:-.06s}
    .busy .tear{animation-duration:1.3s}
    button:disabled :global(svg){animation:spin .8s linear infinite}
  }
  @keyframes dropout{
    0%,12%,19%,55%,81%,100%{opacity:0}
    4%,73%{opacity:.94;transform:translateX(var(--shift));clip-path:polygon(0 18%,100% 18%,100% 23%,0 23%,0 42%,100% 42%,100% 54%,0 54%,0 68%,100% 68%,100% 70%,0 70%)}
    8%,49%,77%{opacity:.84;transform:translateX(calc(-.7 * var(--shift)));clip-path:polygon(0 32%,100% 32%,100% 39%,0 39%,0 58%,100% 58%,100% 62%,0 62%,0 75%,100% 75%,100% 84%,0 84%)}
    16%,52%{opacity:1;transform:translateX(var(--shift));clip-path:inset(48% 0 48%)}
  }
  @keyframes spin{to{transform:rotate(1turn)}}
  @media(max-height:520px){article{width:min(84vw,335px);padding:9px}.sky{aspect-ratio:3}p{font-size:16px;margin:4px auto}h1:lang(en){font-size:26px}}
</style>
