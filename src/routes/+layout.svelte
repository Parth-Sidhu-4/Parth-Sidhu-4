<script lang="ts">
  import {Language} from '$lib/language.svelte';
  import {setContext,onMount} from 'svelte';
  import {Deck} from '$lib/music.svelte';
  import Entrance from '$lib/components/Entrance.svelte';
  let {children}=$props();
  const lang=setContext('language',new Language());
  onMount(()=>lang.restore());
  setContext('mixtape',new Deck());
</script>
{@render children()}
<Entrance />
