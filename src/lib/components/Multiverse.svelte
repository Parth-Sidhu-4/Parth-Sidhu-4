<script lang="ts">
  import {base} from '$app/paths';
  let {earth,bookHeight}:{earth:string;bookHeight:number}=$props();
  const worlds=[
    [1610,'#ff435c',-13],
    [928,'#34d7f4',12],
    [65,'#ff80cb',18],
    [616,'#ffb349',-9]
  ] as const;
</script>

<div class="cosmos" style:--half={bookHeight/2+'px'} aria-hidden="true">
  <svg class="silk" viewBox="0 0 1600 1000" preserveAspectRatio="none" fill="none">
    <defs>
      <pattern id="dust" width="367" height="287" patternTransform="rotate(19)" patternUnits="userSpaceOnUse">
        {#each Array(83) as _,i}
          <circle cx={(i*i*47+11*i)%367} cy={(i*133+i*i*17)%287} r={i%7===0?1.48:.7} opacity={.17+i%5*.11} fill="#ffe7cd"/>
        {/each}
        <path d="M81 92l1.5 7 7 1.5-7 1.5-1.5 7-1.5-7-7-1.5 7-1.5Z" fill="#ffdfce" opacity=".73"/>
      </pattern>
      <g id="thread" stroke="currentColor">
        <path d="M-50 58Q138 270 303 306Q535 425 843 465M-20 789Q85 746 183 762Q470 712 795 534M90 -83Q111 133 303 306Q121 577 183 762Q156 881 5 1040"/>
        <path opacity=".46" d="M-50 61Q138 303 303 306Q505 446 843 465M-20 805Q85 754 183 762Q470 730 795 534M303 306Q167 577 183 762"/>
        <path stroke-width="2" stroke-dasharray="2 8" d="M-30 534Q154 529 303 306Q467 249 628 -19M-40 941Q80 913 183 762Q260 457 745 431"/>
        <path opacity=".42" d="M-70 369Q168 442 303 306Q254 143 391 -28M-90 647Q136 608 183 762Q325 805 451 1030"/>
      </g>
    </defs>
    <path fill="url(#dust)" d="M0 0H1600V1000H0Z"/>
    <use href="#thread" color="#ff5274" opacity=".52"/>
    <use href="#thread" transform="translate(1600 1000) rotate(180)" color="#ff9eae" opacity=".46"/>
  </svg>
  {#each worlds as [id,ink,tilt],i}
    <div class={'world w'+i} style:--color={ink} style:--angle={tilt+'deg'}>
      <svg class="portal" viewBox="-125 -125 250 250" fill="none" stroke="currentColor">
        <g transform={'rotate('+tilt+')'}>
          <path d="M-112 0 -56 -97H56L112 0 56 97H-56Z" opacity=".54" stroke-dasharray="84 4 3 21"/>
          <path d="M-102 0 -51 -88H51L102 0 51 88H-51Z" stroke-width="4" stroke-dasharray="76 5 12 9"/>
          <path d="M-97 0 -48 -84H48L97 0 48 84H-48Z" stroke="#fff1db" opacity=".6"/>
          <circle r="80" stroke-dasharray="2 6" stroke-width="3"/>
          <circle r="77" opacity=".5"/>
          {#each [0,60,120,180,240,300] as a}
            <path transform={'rotate('+a+')'} d="M100 -9 105 0 100 9M110 0H121" stroke-width="2"/>
          {/each}
        </g>
      </svg>
      <div class="globe" style:--land={'url("'+base+'/earth-'+id+'.svg")'}>
        <div class="continents"></div>
        <svg viewBox="-100 -100 200 200" stroke="#fff8e7" stroke-width="1" fill="none" style:transform={'rotate('+tilt+'deg)'}>
          {#each [33,65,88] as r}<ellipse rx={r} ry="100"/>{/each}
          <path d="M0 -100V100M-100 0Q0 31 100 0M-87 -49Q0 -22 87 -49M-87 49Q0 78 87 49M-51 -86Q0 -71 51 -86M-51 86Q0 99 51 86"/>
        </svg>
      </div>
      <bdi>{earth.replace('1218',String(id))}</bdi>
    </div>
  {/each}
</div>

<style>
  .cosmos{position:absolute;inset:0;pointer-events:none;overflow:hidden;background:radial-gradient(ellipse at 50% 60%,#560f34a8,transparent 58%),linear-gradient(125deg,#0f091385,#0708179c)}
  .silk,.portal,.globe svg,.continents,.globe:after{position:absolute;inset:0;width:100%;height:100%}
  .world{position:absolute;width:min(18vw,31vh,325px);aspect-ratio:1;transform:translate(-50%,-50%);color:var(--color);background:radial-gradient(closest-side,color-mix(in srgb,currentColor 25%,transparent),transparent);container-type:inline-size}
  .w0{left:18.94%;top:30.6%}
  .w1{left:11.44%;top:76.2%}
  .w2{left:88.56%;top:23.8%}
  .w3{left:81.06%;top:69.4%}
  .w1,.w2{width:min(12vw,21vh,213px)}
  .globe{position:absolute;inset:22%;border-radius:50%;overflow:hidden;background:#100f21;box-shadow:0 0 0 1px #ffeade,0 0 0 3px currentColor,0 0 19px currentColor}
  .continents{background:currentColor;mask:var(--land) center/cover}
  .globe svg{opacity:.32}
  .globe:after{content:'';background:radial-gradient(circle at 32% 27%,#fff5dd59,transparent 34%,#06051c22 45%,#05041ad9 70%,transparent 75%),radial-gradient(#0006 .5px,transparent 1px) 0 0/3px 3px;box-shadow:inset 3px 2px 4px #fffa;border-radius:50%}
  bdi{position:absolute;top:87%;left:50%;transform:translateX(-50%) rotate(-4deg);font:700 clamp(12px,8cqw,22px)/1.3 var(--sans);text-transform:uppercase;white-space:nowrap;color:#100e17;background:var(--color);border:2px solid #080713;box-shadow:2px 2px #080713,3px 3px var(--color);padding:1px .52em}
  bdi:lang(en){font:italic 400 clamp(12px,8.5cqw,23px)/1.36 var(--display);letter-spacing:.035em}
  @media(max-aspect-ratio: 6/5){
    .cosmos{--gap:max(0px, 50svh - var(--half) - 4vw);container-type:size}
    .w0,.w2{top:min(9svh,calc(var(--gap)/2 - 4px))}
    .w1,.w3{top:calc(100% - min(11svh, var(--gap)/2 + 5px))}
    .w0,.w1{left:15%}
    .w2,.w3{left:85%}
    .world{width:clamp(0px, calc(var(--gap) - 18px), min(23vw,15svh))}
    .silk{width:100svh;height:100vw;left:50%;top:50%;transform:translate(-50%,-50%) rotate(90deg)}
  }
  @media(max-aspect-ratio:6/5) and (min-aspect-ratio: 7/10){
    .world{width:clamp(0px, calc(var(--gap) - 18px), min(15vw,15svh))}
    .w0,.w1{left:10%}
    .w2,.w3{left:90%}
  }
  @container (width < 58px){bdi{display:none}}
</style>
