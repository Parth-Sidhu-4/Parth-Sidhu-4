<script lang="ts">
  import {setContext} from 'svelte';
  import {Deck} from '$lib/music.svelte';
  import Entrance from '$lib/components/Entrance.svelte';
  let {children}=$props();
  setContext('mixtape',new Deck());
</script>
{@render children()}
<Entrance />
