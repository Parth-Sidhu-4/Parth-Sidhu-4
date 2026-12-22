import {getContext} from 'svelte';
import {tracks} from './data/music.json';

export class Deck {
  index = $state(0);
  introActive = $state(false);
  entered = $state(false);
  enabled = $state(false);
  muted = $state(false);
  playing = $state(false);
  prompt = $state(false);
  song = $derived(tracks[this.index]);
  progress=$state(0);
  duration=$state(0);
  disable:()=>void=()=>{};
  seek:(ratio:number)=>void=()=>{};
  pickHour(hour:number){
    let best=25;
    tracks.forEach((t,i)=>{
      const age=(hour-t.hour+24)%24;
      if(t.hour>=0&&age<best){best=age;this.index=i}
    });
  }
  choose(i:number){
    this.index=(i+tracks.length)%tracks.length;
    if(!this.enabled)this.prompt=true;
  }
}
export const deck=()=>getContext<Deck>('mixtape');
