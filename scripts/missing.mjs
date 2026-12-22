import {readFileSync,writeFileSync} from 'node:fs';
const read = path=>JSON.parse(readFileSync('src/lib/'+path+'.json','utf8'));
const home=new URL(read('data/site').home).pathname;
const messages={
 en:'Wrong universe! This page doesn’t exist in this timeline.',
 hi:'गलत ब्रह्मांड! इस दुनिया में यह पन्ना नहीं है।',
 pa:'ਗ਼ਲਤ ਬ੍ਰਹਿਮੰਡ! ਇੱਥੇ ਇਹ ਪੰਨਾ ਨਹੀਂ ਹੈ।',
 'pa-Arab':'غلط دنیا! ایتھے ایہ صفحہ نئیں اے۔',
 ur:'غلط کائنات! یہاں یہ صفحہ موجود نہیں ہے۔',
 gu:'ખોટું બ્રહ્માંડ! અહીં આ પાનું નથી.',
 or:'ଭୁଲ ବ୍ରହ୍ମାଣ୍ଡ! ଏଠାରେ ଏହି ପୃଷ୍ଠା ନାହିଁ।',
 bj:'गलत दुनिया! इहाँ ई पन्ना नइखे।',
 bn:'ভুল মহাবিশ্ব! এখানে এই পাতাটি নেই।',
 mr:'चुकीचं विश्व! इथे हे पान नाही.',
 ta:'தவறான பிரபஞ்சம்! இங்கே இந்தப் பக்கம் இல்லை.',
 te:'తప్పు విశ్వం! ఇక్కడ ఈ పేజీ లేదు.',
 ml:'പ്രപഞ്ചം മാറിപ്പോയി! ഇവിടെ ഈ പേജില്ല.',
 kn:'ತಪ್ಪು ವಿಶ್ವ! ಇಲ್ಲಿ ಈ ಪುಟವಿಲ್ಲ.',
 sd:'غلط ڪائنات! هتي هي صفحو موجود ناهي.',
 'zh-Hans':'走错宇宙了！这条时间线上没有这个页面。',
 'zh-Hant':'走錯宇宙了！這條時間線上沒有這個頁面。',
 ko:'다른 우주에 왔어요! 이곳에는 이 페이지가 없어요.',
 ja:'別の宇宙に来ちゃった！この世界にそのページはありません。',
 ar:'لقد وصلت إلى كون آخر! هذه الصفحة غير موجودة هنا.',
 fa:'وارد جهان دیگری شدی! این صفحه اینجا وجود ندارد.',
 fr:'Mauvais univers ! Cette page n’existe pas ici.',
 de:'Falsches Universum! Diese Seite gibt es hier nicht.',
 es:'¡Universo equivocado! Esta página no existe aquí.',
 pt:'Universo errado! Esta página não existe aqui.',
 it:'Universo sbagliato! Questa pagina qui non esiste.',
 ru:'Не та вселенная! Здесь такой страницы нет.',
 tr:'Yanlış evren! Bu sayfa burada yok.',
 nl:'Verkeerd universum! Deze pagina bestaat hier niet.',
 sv:'Fel universum! Den här sidan finns inte här.'
};
const labels=Object.fromEntries(read('data/languages').map(({code,rtl})=>[code,[messages[code]||messages.en,read('locales/'+code).enter,rtl]]));
writeFileSync('build/404.html',`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>404 | Parth’s Almanac</title>
<style>
body{margin:0;background:radial-gradient(#fff2 1px,transparent 1px) 0 0/6px 6px,radial-gradient(ellipse,#53112d,#090911 70%);display:grid;place-items:center;min-height:100svh;font:700 1.2rem/1.4 system-ui;text-align:center}
main{width:min(80vw,420px);background:#fff6e6;color:#100d16;border:3px solid;padding:16px;box-shadow:5px 5px black,9px 9px #d42020;transform:rotate(-2deg)}
img{width:95%}h1{background:#110e19 url("${home}web.svg") center/cover;color:#fff7ee;text-shadow:5px 3px #f21b32,-5px -3px cyan;font:italic 1000 min(29vw,150px)/1.5 system-ui;letter-spacing:-.08em;margin:8px 0}
a{display:block;padding:12px;background:#bd1420;color:white;text-decoration:none;border:2px solid black}a:hover{background:black}
</style><main><img alt="Parth’s Almanac" src="${home}almanac.svg"><h1>404</h1>
<p>${messages.en}</p><a href="${home}">Swing back to Earth-1218</a></main>
<script>
const labels=${JSON.stringify(labels).replaceAll('<','\\u003c')};
try{
 const code=localStorage.getItem('portfolioLanguage');
 if(code!=='en' && Object.hasOwn(labels,code)){
  const [message,enter,rtl]=labels[code];
  document.documentElement.lang=code==='bj'?'bho':code;
  document.documentElement.dir=rtl?'rtl':'ltr';
  document.querySelector('p').textContent=message;
  document.querySelector('a').textContent=enter;
 }
}catch{}
</script></html>`);
