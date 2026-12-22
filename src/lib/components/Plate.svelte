<script lang="ts">
  import { deck } from '$lib/music.svelte';
  const soundtrack=deck();
  import { base } from '$app/paths';
  let { art, image }: { art: number; image:string } = $props();
  const feature = [
    [154, 751],
    [154, 840],
    [152, 933],
  ];
  const crop = $derived(
    art < 3
      ? feature[art].join(' ') + ' 366 71'
      : [((art - 3) % 2) * 768 + 6, Math.floor((art - 3) / 2) * 256 + 55, 756, 146].join(' '),
  );
</script>

{#if image}<img class="plate" src={base+image} alt="" style="object-fit:cover" />{:else}
<svg
  class="plate"
  aria-hidden="true"
  viewBox={crop}
  preserveAspectRatio="xMidYMid slice"
  overflow="hidden"
>
  <image
    href={soundtrack.entered ? base + '/images/' + (art < 3 ? 'cover' : 'plates') + '.webp' : undefined}
    width="1536"
    height="1024"
  />
</svg>{/if}

<style>
  .plate {
    display: block;
    width: 100%;
    aspect-ratio: 5.15;
    overflow: hidden;
  }
</style>
