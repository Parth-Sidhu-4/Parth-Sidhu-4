<script lang="ts">
  import {deck} from '$lib/music.svelte';
  const soundtrack=deck();
  import { onDestroy } from 'svelte';
  import { base } from '$app/paths';
  import {
    ArrowDown,
    ArrowUpRight,
    MousePointer2,
    Pointer,
    CornerDownLeft,
  } from '@lucide/svelte';
  import type { Dictionary } from '$lib/catalog';
  let {
    t,
    locale,
    open,
  }: { t: Dictionary; locale: string; open: (id: string) => void } = $props();
  const availability: Record<string,string> = {
    "en": "Looking for opportunities",
    "hi": "नए अवसरों की तलाश में",
    "pa": "ਨਵੇਂ ਮੌਕਿਆਂ ਦੀ ਭਾਲ ਵਿੱਚ",
    "pa-Arab": "نویں موقعیاں دی تلاش وچ",
    "ur": "نئے مواقع کی تلاش میں",
    "gu": "નવી તકોની શોધમાં",
    "or": "ନୂଆ ସୁଯୋଗ ଖୋଜୁଛି",
    "bj": "नया मौका के तलाश में बानी",
    "bn": "নতুন সুযোগ খুঁজছি",
    "mr": "नव्या संधींच्या शोधात",
    "ta": "புதிய வாய்ப்புகளைத் தேடுகிறேன்",
    "te": "కొత్త అవకాశాల కోసం చూస్తున్నాను",
    "ml": "പുതിയ അവസരങ്ങൾ തേടുന്നു",
    "kn": "ಹೊಸ ಅವಕಾಶಗಳನ್ನು ಹುಡುಕುತ್ತಿದ್ದೇನೆ",
    "sd": "نون موقعن جي ڳولا ۾",
    "zh-Hans": "正在寻找新机会",
    "zh-Hant": "正在尋找新機會",
    "ko": "새로운 기회를 찾고 있습니다",
    "ja": "新しい機会を探しています",
    "ar": "أبحث عن فرص جديدة",
    "fa": "به دنبال فرصت‌های تازه هستم",
    "fr": "À la recherche de nouvelles opportunités",
    "de": "Auf der Suche nach neuen Chancen",
    "es": "Busco nuevas oportunidades",
    "pt": "À procura de novas oportunidades",
    "it": "Cerco nuove opportunità",
    "ru": "Ищу новые возможности",
    "tr": "Yeni fırsatlar arıyorum",
    "nl": "Op zoek naar nieuwe kansen",
    "sv": "Söker nya möjligheter"
};
  let phase = $state<'mask' | 'opening' | 'portrait' | 'closing'>('mask');
  const visible = $derived(phase !== 'mask');
  const returning = $derived(phase === 'closing');
  const incoming = $derived(base + (returning ? '/images/cover.webp' : '/images/unmasked.webp'));
  const outgoing = $derived(base + (returning ? '/images/unmasked.webp' : '/images/cover.webp'));
  // Anchor small print offsets to the silhouette, glasses and jaw, clear of the eyes.
  const edges = [[241,94],[279,50],[236,183],[277,210],[340,152],[442,124],
    [492,153],[545,184],[575,236],[622,198],[656,120],[524,61],[386,75],
    [284,310],[347,345],[468,318],[533,280],[401,196],[593,40]];
  const random = (n:number) => Math.floor(Math.random()*n);
  function flecks() {
    const pool = edges.slice();
    return Array.from({length:3+random(3)}, () => {
      const [cx,cy] = pool.splice(random(pool.length),1)[0];
      const x=cx+random(19)-9, y=cy+random(21)-10;
      const w=14+random(32), h=3+random(7);
      const dx=(random(2)?1:-1)*(3+random(6));
      return {x,y,w,h,dx,dy:random(5)-2,ink:['#dc3570','#269fd9','#e1535e'][random(3)]};
    });
  }
  let chips=$state.raw<ReturnType<typeof flecks>>([]);
  $effect(()=>{
    if(phase!=='portrait')return;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let next:ReturnType<typeof setTimeout>;
    function refresh(){
      if(motion.matches)return;
      chips=flecks();
      next=setTimeout(refresh,90+random(100));
    }
    refresh();
    return ()=>{clearTimeout(next);chips=[]};
  });
  let timer: ReturnType<typeof setTimeout>;
  function reveal() {
    if (phase !== 'mask') return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    phase = still ? 'portrait' : 'opening';
    timer = setTimeout(() => {
      phase = 'portrait';
      timer = setTimeout(() => {
        phase = still ? 'mask' : 'closing';
        if (!still) timer = setTimeout(() => phase = 'mask', 380);
      }, 1800);
    }, still ? 0 : 460);
  }
  onDestroy(() => clearTimeout(timer));
</script>

<section class={['hero', { translated: locale !== 'en' }]}>
  <div class="identity" dir="ltr">
    <div class="file">
      <span aria-hidden="true"></span><bdi>{t.earth}</bdi>
    </div>
    <h1 aria-label="Parth Sidhu">PARTH <br />SIDHU<i></i></h1>
  </div>
  <button
    type="button"
    class={['landscape', phase, { visible }]}
    aria-label="Reveal Parth behind the mask"
    onpointerenter={(e) => { if (e.pointerType === 'mouse') reveal(); }}
    onclick={reveal}
  >
    <svg viewBox="499 72 1037 601" overflow="hidden">
      <defs>
        <clipPath id="skyline">
          <path
            d="M499 72H1536V673H499V658H534V600H594L635 561V514L603 509V462L499 461Z"
          />
        </clipPath>
      </defs>
      <image
        href={soundtrack.entered ? base + '/images/cover.webp' : undefined}
        clip-path="url(#skyline)"
        width="1536"
        height="1024"
      />
      <g transform="translate(499 72)">
        <clipPath id="heroPortrait">
          <path
            d="M136 0 H748 V305 L694 342 L604 393 L467 429 L371 436 L265 417 L138 308Z"
          />
        </clipPath>
        <defs>
          <image id="portraitInk" href={soundtrack.entered ? base + '/images/unmasked.webp' : undefined} x="-499" y="-72" width="1536" height="1024" />
          <pattern id="screenDots" width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.6" fill="#160f29"/>
          </pattern>
          <clipPath id="rips">
            <path d="M190 53h452v9H190zM214 94h270v23H214zM185 166h485v8H185zM209 207h331v32H209zM290 285h372v6H290zM240 319h318v17H240zM290 370h231v28H290z"/>
          </clipPath>
          <clipPath id="pinkCuts">
            <path
              d="M160 36H544L461 102H200ZM220 144H642V165H220ZM245 240L548 205L516 271L245 297ZM330 333H665V350H330Z"
            />
          </clipPath>
          <clipPath id="blueCuts">
            <path
              d="M345 12H690V34H345ZM202 108H550L464 139H202ZM167 180H646V201H167ZM255 306H519V328H255Z"
            />
          </clipPath>
          <filter id="pinkInk" color-interpolation-filters="sRGB">
            <feColorMatrix
              values=".22 .5 .08 0 .45  .09 .25 .04 0 0  .16 .36 .08 0 .15  0 0 0 1 0"
            />
            <feColorMatrix type="saturate" values="0.7" />
          </filter>
          <filter id="blueInk" color-interpolation-filters="sRGB">
            <feColorMatrix
              values=".08 .2 .04 0 0  .18 .45 .07 0 .21  .22 .5 .08 0 .48  0 0 0 1 0"
            />
            <feColorMatrix type="saturate" values="0.7" />
          </filter>
        </defs>
        <g clip-path="url(#heroPortrait)">
          <use class="portrait-reveal" href="#portraitInk" />
          {#if phase === 'portrait'}
            <g class="micro" aria-hidden="true" pointer-events="none">
              {#each chips as chip}
                <g transform={`translate(${chip.x} ${chip.y})`}>
                  <svg width={chip.w} height={chip.h} overflow="hidden">
                    <use href="#portraitInk" x={chip.dx-chip.x} y={chip.dy-chip.y} opacity=".86" />
                    <path d={`M0 0H${chip.w}v2H0Z M${chip.w/3} 2h4v${chip.h-2}h-4Z`} fill={chip.ink} opacity=".78"/>
                  </svg>
                  <rect x={chip.w+3} y={chip.dy} width="4" height="3" fill={chip.ink} opacity=".72"/>
                </g>
              {/each}
            </g>
          {/if}
          {#if phase === 'opening' || phase === 'closing'}
            <g class="fracture" aria-hidden="true">
              <g clip-path="url(#pinkCuts)">
                <image class="offset-a" href={incoming} x="-499" y="-72" width="1536" height="1024" filter="url(#pinkInk)" />
              </g>
              <g clip-path="url(#blueCuts)">
                <image class="offset-b" href={outgoing} x="-499" y="-72" width="1536" height="1024" filter="url(#blueInk)" />
              </g>
              <g class="echo" clip-path="url(#rips)">
                <image href={outgoing} x="-499" y="-72" width="1536" height="1024" />
                <path fill="url(#screenDots)" d="M178 0H705V430H178Z"/>
              </g>
              <g class="offset-b" fill="#269fd9">
                <path d="M248 83h114v4H248zM528 279h123v5H528zM319 343h55v3h-55z"/>
                <path fill="#dc3570" d="M191 181h131v6H191zM432 118h148v3H432zM382 373h96v6h-96z"/>
                <path stroke="#5ebfdf" stroke-width="3" fill="none" d="M225 99l16 16m0-16-16 16m310 114h22m-11-11v22M340 314l14 14m0-14-14 14"/>
              </g>
            </g>
          {/if}
        </g>
        <path
          fill="#090809"
          d="M650 601L729 574L681 580L733 556L690 555L792 528L765 539L868 514L846 530L981 492L962 502L1037 456V601Z"
        />
        <path
          fill="#e21b23"
          d="M705 601L832 566L758 594L949 541L797 601H747L786 585ZM920 601L1037 491V509L964 568L1037 516L1004 547L1037 529V548L957 601Z"
        />
        <path
          fill="none"
          stroke="#fff3df"
          stroke-width="2"
          d="M691 601Q881 544 1037 470M844 601Q962 519 1037 470M966 601L1037 470M808 563Q870 559 896 565Q938 554 985 567Q1009 582 1037 572M921 518Q948 516 963 521Q983 517 1007 526Q1029 536 1037 528M995 489Q1006 489 1012 488Q1018 488 1026 490L1037 490"
        />
        <path
          class="sense"
          fill="#090909"
          stroke="#fff5ea"
          stroke-width="3"
          paint-order="stroke"
          d="M203 145L161 113L169 111L124 72L187 110L177 114ZM205 172L147 158L152 153L90 145L168 145L162 153ZM207 197L164 209L166 202L112 224L182 207L177 212Z"
        />
      </g>
    </svg>
    <span class="reveal-cue" aria-hidden="true">
      <img src={base + '/spider.svg'} alt="" />
      <span class="mouse"><MousePointer2 size={18} /></span>
      <span class="touch"><Pointer size={18} /></span>
      <span class="key"><CornerDownLeft size={18} /></span>
    </span>
  </button>
  <div class="intro">
    <p class="role">{t.role}</p>
    <p class="bio">{t.lead}</p>
    <a class="availability" href="#contact">
      {availability[locale] ?? availability.en}<ArrowUpRight size={18} aria-hidden="true" />
    </a>
  </div>
  <section class="about" aria-labelledby="about-heading" dir="auto">
    <div class="portrait-frame"><img decoding="async" fetchpriority="low" src={base + t.photo} alt="Parth Sidhu" /></div>
    <div class="copy">
      <h2 id="about-heading">{t.about_me_heading}</h2>
      <p><em>{t.about_opening}</em></p>
      {#each t.about_story.split(/\r?\n/).filter(line => line.trim()) as paragraph}
        <p>{paragraph}</p>
      {/each}
      <p><a class="poet" href={base + '/writing/'} title={t.nav_poems_articles}><em>{t.about_poet}</em></a></p>
      <p><strong><em>{t.about_closing}</em></strong></p>
      <div class="actions">
        <a class="solid" href="#projects">{t.explore} <ArrowDown /></a>
        <a
          class="line-link"
          href={base + '/?file=resume'}
          onclick={(e) => {
            e.preventDefault();
            open('resume');
          }}
        >
          {t.resume}
          <ArrowUpRight />
        </a>
      </div>
    </div>
  </section>
</section>

<style>
  .hero {
    position: relative;
    isolation: isolate;
    min-height: 39.6cqw;
    padding: 1.95cqw 2.9cqw 2.45cqw;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    direction: ltr;
  }
  .identity {
    display: flex;
    flex-direction: column;
    gap: 1.45cqw;
  }
  .file {
    display: flex;
    align-items: center;
    font: 500 1.19cqw var(--mono);
    gap: 1.6cqw;
    letter-spacing: 0.015em;
  }
  .file span {
    width: 6.6cqw;
    height: 1.8cqw;
    background: repeating-linear-gradient(
      90deg,
      #070707 0 2px,
      transparent 2px 4px,
      #070707 4px 5px,
      transparent 5px 7px,
      #070707 7px 11px,
      transparent 11px 12px,
      #070707 12px 13px,
      transparent 13px 16px,
      #070707 16px 18px,
      transparent 18px 21px
    );
  }
  h1 {
    font: 400 10.9cqw/0.93 var(--display);
    letter-spacing: 0.015em;
    -webkit-text-stroke: 0.015em;
    transform: scaleX(1.025);
    transform-origin: left;
    margin-left: -0.25cqw;
  }
  h1 i {
    display: inline-block;
    height: 0.205em;
    width: 0.17em;
    background: var(--red);
    margin-left: 0.055em;
  }
  .landscape, .landscape :global(*) {
    -webkit-tap-highlight-color: transparent;
    -webkit-touch-callout: none;
    user-select: none;
    touch-action: manipulation;
  }
  .landscape {
    position: absolute;
    right: 0;
    top: 0;
    width: 67.51%;
    z-index: -1;
    mix-blend-mode: multiply;
    cursor: pointer;
    pointer-events: auto;
  }
  .sense {
    opacity: 0;
    transform-origin: 210px 170px;
  }
  .visible .sense {
    animation: tingle 0.52s ease-out;
  }
  @keyframes tingle {
    0% {
      opacity: 0;
      transform: scale(0.4);
    }
    25%,
    65% {
      opacity: 1;
      transform: scale(1);
    }
    100% {
      opacity: 0;
      transform: scale(1.2);
    }
  }
  .portrait-reveal {opacity:0}
  .portrait .portrait-reveal, .opening .portrait-reveal {opacity:1}
  .opening {--burst:460ms;--direction:normal}
  .closing {--burst:380ms;--direction:reverse}
  .opening .portrait-reveal,.closing .portrait-reveal {
    animation: swap var(--burst) steps(1,end) var(--direction) both;
  }
  .fracture,.offset-a,.offset-b,.echo {
    animation: burst var(--burst) steps(1,end) var(--direction) both;
    pointer-events:none;
  }
  .offset-a {animation-name:slice}
  .offset-b {animation-name:drift}
  .echo {animation-name:tear}
  @keyframes swap {
    0%,24% {opacity:0}
    15% {opacity:.36;transform:translate(8px,-2px)}
    36% {opacity:.92;transform:translate(-4px,2px)}
    48% {opacity:.54;transform:translate(3px,0)}
    61%,100% {opacity:1;transform:none}
  }
  @keyframes burst {
    0%,100% {opacity:0}
    7% {opacity:.55}
    19% {opacity:.92}
    31% {opacity:.5}
    43% {opacity:1}
    60% {opacity:.68}
    74% {opacity:.28}
    83% {opacity:.48}
    92% {opacity:.18}
  }
  @keyframes slice {
    0%,100% {transform:none}
    9% {transform:translate(-14px,2px)}
    23% {transform:translate(29px,-5px)}
    39% {transform:translate(-41px,4px)}
    56% {transform:translate(12px,0)}
    70% {transform:translate(-6px,-2px)}
    84% {transform:translate(4px,0)}
  }
  @keyframes drift {
    0%,100% {transform:none}
    12% {transform:translate(18px,-2px)}
    28% {transform:translate(-24px,6px)}
    42% {transform:translate(32px,-3px)}
    62% {transform:translate(-15px,2px)}
    79% {transform:translate(9px,0)}
  }
  @keyframes tear {
    0%,100% {transform:none}
    15% {transform:translate(-8px,0)}
    34% {transform:translate(42px,5px)}
    50% {transform:translate(-22px,-3px)}
    69% {transform:translate(12px,0)}
    85% {transform:translate(-3px,0)}
  }
  .reveal-cue {
    position: absolute;
    left: 45%;
    top: 28%;
    width: clamp(30px, 3.2vw, 49px);
    aspect-ratio: 1;
    pointer-events: none;
    transition: opacity 0.12s;
    transform-origin: 50% -100%;
    animation: sway 1.25s ease-in-out infinite alternate;
  }
  .reveal-cue img {
    width: 100%;
    transform: rotate(180deg);
  }
  .reveal-cue::before {
    content: '';
    position: absolute;
    bottom: 92%;
    left: 50%;
    width: 2px;
    height: 100%;
    background: var(--paper);
    box-shadow: 1px 0 black;
  }
  @keyframes sway {
    from {
      transform: rotate(-14deg);
    }
    to {
      transform: rotate(14deg);
    }
  }
  .reveal-cue span {
    position: absolute;
    bottom: -32%;
    right: -29%;
    color: var(--ink);
    background: var(--paper);
    border: 2px solid;
    border-radius: 50%;
    padding: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    .micro, .fracture {
      display: none;
    }
  }
  .availability {
    display:inline-flex;align-items:center;gap:.55em;max-width:100%;
    background:#ffcf36;color:#100e10;border:2px solid;
    padding:.35em .75em;box-shadow:3px 3px #100e10;
    font:800 clamp(15px,1.35cqw,21px)/1.2 var(--sans);
    text-decoration:none;transform:rotate(-1deg);margin:0 0 14px;
  }
  .availability:lang(en){font-family:var(--display);font-weight:400;text-transform:uppercase;letter-spacing:.035em}
  .availability::before{content:"";width:.6em;height:.6em;flex:none;background:#cd161c;border:1px solid #100e10}
  .availability:hover,.availability:focus-visible{background:#bd1420;color:white;border-color:#100e10}
  .about {
    order: 3;
    width: 100%;
    margin-top: auto;
    display: grid;
    grid-template-columns: clamp(112px, 12cqw, 190px) 1fr;
    gap: 2.5cqw;
    align-items: center;
    padding: 1.6cqw 0 0;
    border-top: 2px solid;
  }
  .portrait-frame {
    width: 100%;
    aspect-ratio: 1;
    overflow: hidden;
    border: 3px solid;
    box-shadow: 5px 5px var(--red);
    transform: rotate(-3deg);
    background: var(--paper);
  }
  .portrait-frame img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: saturate(0.68) brightness(1.09);
  }
  .about p {
    font: 400 clamp(17px, 1.34cqw, 23px)/1.38 var(--sans);
    margin-top: 0.22em;
    overflow-wrap: anywhere;
  }
  .poet {
    color: var(--red);
    text-decoration: underline;
    text-decoration-thickness: 0.08em;
    text-underline-offset: 0.16em;
  }
  .poet:hover, .poet:focus-visible {
    text-decoration-thickness: 0.13em;
  }
  .about .actions {
    margin-top: 1em;
  }
  .hero .intro {
    min-height: 13.95cqw;
  }
  @media (max-width: 900px) {
    .hero .intro {
      min-height: auto;
    }
    .about {
      padding-top: 20px;
    }
  }
  @media (max-width: 600px) {
    .about {
      display: block;
    }
    .portrait-frame {
      float: inline-start;
      width: 26%;
      margin: 4px 0 14px;
      margin-inline-end: 18px;
    }
    .about .actions {
      clear: both;
    }
  }
  .reveal-cue span {
    display: none;
  }
  .reveal-cue .mouse {
    display: grid;
  }
  @media (hover: none), (pointer: coarse) {
    .reveal-cue .mouse {
      display: none;
    }
    .reveal-cue .touch {
      display: grid;
    }
  }
  .landscape:focus-visible .reveal-cue span {
    display: none;
  }
  .landscape:focus-visible .reveal-cue .key {
    display: grid;
  }
  .visible .reveal-cue {
    opacity: 0;
  }
  @media (prefers-reduced-motion: reduce) {
    .reveal-cue {
      animation: none;
    }
  }
  .landscape:focus-visible {
    outline-offset: -5px;
  }
  .identity,
  .intro {
    z-index: 1;
  }
  .identity {
    pointer-events: none;
  }
  .landscape > svg {
    width: 100%;
    display: block;
  }
  .intro {
    max-width: 39cqw;
    margin-top: 0.49cqw;
  }
  .role {
    font: 400 1.83cqw/1.22 var(--display);
    letter-spacing: 0.018em;
    -webkit-text-stroke: 0.02em;
  }
  .bio {
    white-space: pre-line;
    font: 500 1.2cqw/1.36 var(--mono);
    letter-spacing: -0.023em;
    max-width: 38.8cqw;
    margin: 0.82cqw 0 1.73cqw;
  }
  .actions {
    display: flex;
    gap: 2.9cqw;
    align-items: center;
    flex-wrap: wrap;
  }
  .actions .solid {
    font-size: 1.65cqw;
    padding: 0.71cqw 1.7cqw;
  }
  .actions .line-link {
    font-size: 1.4cqw;
  }
  .translated .intro {
    width: 35cqw;
    max-width: 35cqw;
  }
  .translated .role {
    -webkit-text-stroke: 0;
    font: 800 clamp(18px, 1.65cqw, 30px)/1.3 var(--sans);
  }
  .translated .bio {
    font: 500 max(16px, 1.25cqw)/1.45 var(--sans);
  }
  :global(html[dir='rtl']) .intro {
    direction: rtl;
  }
  @media (max-width: 1150px) {
    .bio {
      white-space: normal;
    }
    .bio {
      font: 500 16px/1.28 var(--sans);
      max-width: 36cqw;
    }
    .file {
      font-size: 14px;
    }
    .actions .solid {
      font-size: 19px;
      padding: 10px 18px;
    }
    .actions .line-link {
      font-size: 16px;
    }
    .role {
      font-size: 1.85cqw;
    }
    .landscape {
      top: 0;
      bottom: auto;
    }
    .hero {
      padding-bottom: 1.8cqw;
    }
  }
  @media (max-width: 900px) {
    .hero {
      padding: 3cqw 4cqw;
      min-height: 0;
    }
    .landscape {
      top: 0;
      bottom: auto;
      width: 67%;
      right: 0%;
    }
    .file {
      font-size: clamp(10px, 1.75cqw, 14px);
      gap: 1.4cqw;
    }
    .identity {
      gap: 2.7cqw;
    }
    h1 {
      font-size: 11.8cqw;
    }
    .hero .intro,
    .hero.translated .intro {
      margin-top: 10.5cqw;
      width: 100%;
      max-width: none;
    }
    .role {
      font-size: clamp(20px, 3.5cqw, 32px);
    }
    .bio {
      font: 500 16px/1.42 var(--mono);
      max-width: 68ch;
      margin: 12px 0 18px;
    }
    .actions {
      gap: 6cqw;
    }
  }
  @media (max-width: 600px) {
    .hero {
      padding: 5cqw 5cqw 6cqw;
    }
    .landscape {
      position: relative;
      width: 82%;
      clip-path: polygon(
        22% 0,
        100% 0,
        100% 100%,
        0 100%,
        0 76%,
        19% 74%,
        23% 70%,
        24% 63%,
        21% 50%,
        20% 36%,
        21% 21%
      );
      margin: 3cqw -5.555% 0 auto;
      right: auto;
      order: 1;
      top: auto;
    }
    .identity {
      gap: 4cqw;
    }
    h1 {
      font-size: 14.8cqw;
      line-height: 0.98;
      position: absolute;
      top: 14cqw;
      left: 4.7cqw;
      z-index: 2;
    }
    .file {
      font-size: clamp(12px, 3cqw, 15px);
      gap: 3cqw;
    }
    .file span {
      width: 15cqw;
      height: 4cqw;
    }
    .hero .intro,
    .hero.translated .intro {
      order: 2;
      margin-top: 4cqw;
    }
    .role {
      font-size: clamp(16px, 4.65cqw, 25px);
    }
    .bio {
      font-size: 16px;
      letter-spacing: -0.04em;
    }
    .actions .solid {
      font-size: 18px;
      padding: 12px 15px;
    }
    .actions {
      gap: 5cqw;
    }
  }
</style>
