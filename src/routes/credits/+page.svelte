<script lang="ts">
  import '../../style.css';
  import {base} from '$app/paths';
  import notice from './notice.md?raw';
  import marks from './marks.json';
  import site from '$lib/data/site.json';
  const lines=notice.split(/\r?\n/).filter(Boolean);
  const sections=lines.filter(s=>s.startsWith('## '));
</script>
<svelte:head>
  <title>Copyright &amp; creative acknowledgements | Parth Sidhu</title>
  <link rel="canonical" href={site.home+'credits/'} />
</svelte:head>
<main id="top" lang="en">
  <div class="bar"><a href={base+'/'}>← Parth’s Almanac</a><a href={base+'/#contact'}>Contact ↗</a></div>
  <article>
    {#each lines as line}
      {#if line.startsWith('# ')}
        <h1>{line.slice(2)}</h1>
        <details><summary>Jump to a section</summary>
          {#each sections as title,i}<a href={'#part-'+(i+1)}>{title.slice(3)}</a>{/each}
        </details>
      {:else if line.startsWith('## ')}
        <h2 id={'part-'+(sections.indexOf(line)+1)}>{line.slice(3)}</h2>
      {:else if line.startsWith('### ')}
        <h3>{line.slice(4)}</h3>
      {:else if line==='---'}<hr />
      {:else}
        <p class={{bullet:line.startsWith('- ')}}>
          {#each line.replace(/^- /,'').split(/(\*\*[^*]+\*\*|\*[^*]+\*|https:\/\/\S+)/g) as part}
            {#if part.startsWith('**')}<b>{part.slice(2,-2)}</b>{:else if part.startsWith('*')}<em>{part.slice(1,-1)}</em>{:else if part.startsWith('https://')}<a href={part}>{part}</a>{:else}{part}{/if}
          {/each}
        </p>
      {/if}
    {/each}
  </article>
  <aside aria-label="Studio, label and platform acknowledgements">
    <div class="slug">Creative credits <small>Independent tribute • No endorsement</small></div>
    <div class="marks">
      {#each marks as mark,i}
        <a title={mark.name} aria-label={mark.name+' logo source'} href={mark.source} target="_blank" rel="noopener"
          style:background-image={'url('+base+'/credits.webp)'}
          style:background-position={((i%4)*100/3)+'% '+(Math.floor(i/4)*20)+'%'}></a>
      {/each}
    </div>
  </aside>
  <div class="bar"><a href={base+'/'}>← Back to portfolio</a><a href="#top">Top ↑</a></div>
</main>
<style>
  main{max-width:1100px;margin:auto;padding:0 5vw 3rem;overflow-wrap:anywhere}
  article{max-width:76ch;margin:auto;font:19px/1.55 var(--sans)}
  .bar{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;border-bottom:4px solid;padding:1.2rem 0;font:16px var(--mono)}
  h1,h2,h3,.slug{font:clamp(34px,5vw,68px)/1.14 var(--display);margin:2rem 0 1rem}
  h2{border-top:3px solid var(--ink);padding-top:.8rem;font-size:clamp(26px,3vw,38px);color:var(--red)}
  h3{font-size:24px}
  p{margin:.9rem 0}
  .bullet{margin:.2rem 0 .2rem 1.4rem;display:list-item}
  details{border-block:1px solid;padding:.65rem 0;font:16px/1.8 var(--mono)}
  summary{cursor:pointer}
  details a{display:block}
  a{text-decoration:underline}
  aside{margin:3rem 0;border:3px solid;box-shadow:5px 5px var(--red)}
  .slug{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;padding:12px;margin:0;background:var(--ink);color:var(--paper);font-size:28px;text-transform:uppercase}
  small{font:13px var(--mono)}
  .marks{display:flex;flex-wrap:wrap;justify-content:center;background:radial-gradient(#9a512016 1px, transparent 1px) 0 0/4px 4px}
  .marks a{width:25%;aspect-ratio:2;background-size:400% 600%;background-repeat:no-repeat;mix-blend-mode:multiply;transform:scale(.78)}
  .marks a:hover{transform:scale(.88) rotate(-3deg)}
  @media(max-width:660px){.marks a{width:50%}}
</style>
