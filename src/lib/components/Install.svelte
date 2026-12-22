<script lang="ts">
  import {onMount} from 'svelte';
  import {Download, X, Share} from '@lucide/svelte';
  import {language} from '$lib/language.svelte';
  import {deck} from '$lib/music.svelte';

  type Invite = Event & {prompt: () => Promise<unknown>};
  const lang=language(), d=deck();
  let invitation=$state<Invite>();
  let ios=$state(false), hidden=$state(false), guide=$state(false);
  onMount(()=>{
    const standalone=matchMedia('(display-mode: standalone)');
    if(standalone.matches || (navigator as Navigator & {standalone?:boolean}).standalone)return;
    ios=/iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
    function ready(e:Event){
      if(hidden)return;
      e.preventDefault();
      invitation=e as Invite;
    }
    function dismiss(){hidden=true;invitation=undefined}
    window.addEventListener('beforeinstallprompt',ready);
    window.addEventListener('appinstalled',dismiss);
    return ()=>{
      window.removeEventListener('beforeinstallprompt',ready);
      window.removeEventListener('appinstalled',dismiss);
    };
  });
  async function install(){
    if(!invitation){guide=!guide;return}
    const request=invitation;
    invitation=undefined;
    try{await request.prompt()}catch{hidden=true}
  }
</script>
{#if d.entered && !hidden && (invitation || ios)}
  <aside>
    <button class="install" onclick={install}><Download size={18}/>{lang.words.install}</button>
    {#if guide}<span><Share size={16}/>{lang.words.ios_install}</span>{/if}
    <button class="close" aria-label={lang.words.close} onclick={()=>hidden=true}><X size={18}/></button>
  </aside>
{/if}
<style>
  aside{background:var(--ink);color:var(--paper);margin:0 2cqw;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;padding:4px 8px}
  button,span{display:flex;align-items:center;gap:8px;min-height:38px;font:700 16px/1.3 var(--sans)}
  button{border:0;background:transparent;padding:5px 12px}
  .install{background:var(--red);color:white;box-shadow:3px 2px #00bfd1}
  .install:hover{background:#a61414}
  .close{color:white}
  span{order:2}
</style>
