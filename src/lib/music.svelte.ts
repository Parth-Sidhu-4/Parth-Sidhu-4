import {getContext} from 'svelte';
import {tracks} from './data/music.json';

export class Deck {
  index = $state(0);
  enabled = $state(false);
  muted = $state(false);
  playing = $state(false);
  prompt = $state(false);
  song = $derived(tracks[this.index]);
  choose(i:number){
    this.index=(i+tracks.length)%tracks.length;
    if(!this.enabled)this.prompt=true;
  }
}
export const deck=()=>getContext<Deck>('mixtape');
