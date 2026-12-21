<script lang="ts">
  import {setContext} from 'svelte';
  import {Deck} from '$lib/music.svelte';
  import Sound from '$lib/components/Sound.svelte';
  import Entrance from '$lib/components/Entrance.svelte';
  let {children}=$props();
  setContext('mixtape',new Deck());
</script>
{@render children()}
<Entrance />
<Sound />
