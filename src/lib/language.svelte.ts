import {getContext} from 'svelte';
import {en, languages, loadLocale, type Dictionary} from './catalog';

export class Language {
  code=$state('en');
  words=$state<Dictionary>(en);
  info=$derived(languages.find(l=>l.code===this.code) ?? languages[0]);
  tag=$derived(this.code==='bj'?'bho':this.code);
  error=$state(false);
  private pending=0;
  restore(){
    try {
      const code=localStorage.getItem('portfolioLanguage');
      if(code)void this.select(code);
    } catch {}
  }
  async select(code:string){
    if(!languages.some(l=>l.code===code))return;
    const request=++this.pending;
    try{
      const words=await loadLocale(code);
      if(request!==this.pending)return;
      this.words=words;
      this.code=code;
      this.error=false;
      document.documentElement.lang=this.tag;
      document.documentElement.dir=this.info.rtl?'rtl':'ltr';
      try{localStorage.setItem('portfolioLanguage',code)}catch{}
    }catch{if(request===this.pending)this.error=true}
  }
}
export const language=()=>getContext<Language>('language');
