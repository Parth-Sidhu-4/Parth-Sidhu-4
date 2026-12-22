import {readFileSync,writeFileSync,readdirSync,mkdirSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const read = path => JSON.parse(readFileSync(path+'.json','utf8'));
const write = (name,obj) => writeFileSync('src/lib/'+name+'.json',JSON.stringify(obj,null,2)+'\n');
const ids = new Set(['resume']);
function list(folder) {
  const path='content/'+folder+'/';
  return readdirSync(path).filter(f=>f.endsWith('.json')).map(f=>{
    const row=read(path+f.slice(0,-5));
    assert(/^[a-z0-9][a-z0-9_-]*$/.test(row.id)&&!ids.has(row.id), 'Invalid or duplicate ID in '+f);
    ids.add(row.id);
    return row;
  }).sort((a,b)=>(a.order??100)-(b.order??100)||a.id.localeCompare(b.id));
}
function asset(src) {
  if(!src)return '';
  assert(/^\/(uploads|logos|images)\/[^?#]+\.(webp|png|jpe?g)$/i.test(src)&&!src.includes('..')&&existsSync('static'+src), 'Invalid image '+src);
  return src;
}
const resumes=read('content/resumes');
for(const role of ['communication','hardware','software']){
  const path=resumes[role];
  assert(/^\/resumes\/[^?#\\]+\.pdf$/i.test(path) && !path.includes('..') && existsSync('static'+path),
    'Select an existing PDF for '+role+' in Résumé picker');
  assert(readFileSync('static'+path).subarray(0,5).toString()==='%PDF-', 'Invalid PDF for '+role);
}
write('data/resumes',resumes);
const site=read('src/lib/data/site');
if(site.preview) asset(site.preview);
const projects=list('projects'), jobs=list('experience'), schools=list('education'), profile=read('content/profile');
assert(projects.length&&jobs.length&&schools.length,'Keep at least one project, job and school');
write('data/projects',projects.map(p=>{
  if(p.url)assert.equal(new URL(p.url).protocol,'https:');
  const art=p.art??0;
  assert(Number.isInteger(art)&&art>=0&&art<=10);
  return {id:p.id,title:p.card||p.title.en,category:p.category,tools:p.tools,url:p.url||null,art,image:asset(p.image),gallery:(p.gallery??[]).map(asset).filter(Boolean)};
}));
write('data/writing',list('writing').map(w=>{
  assert(w.body.trim()&&['poem','article'].includes(w.type));
  if(w.type==='article')assert.doesNotMatch(w.body,/<(?!\/?(?:br|p|em|strong)>)/i);
  return {...w,image:asset(w.image),abstract:w.abstract||''};
}));
const skills=read('content/skills');
write('data/skills',Object.keys(skills).map((_,i)=>{
  const group=skills['group'+(i+1)];
  assert(group?.trim(), 'Missing skill group '+(i+1));
  return group;
}));
const links=read('content/socials').links;
assert(links.some(l=>l.name==='Email'));
write('data/socials',links.map(l=>{
  assert.equal(new URL(l.url).protocol,l.name==='Email'?'mailto:':'https:');
  const icon='/social/'+l.name.toLowerCase()+'.svg';
  return {...l,icon:/^[a-z0-9]+$/i.test(l.name)&&existsSync('static'+icon)?icon:'/mark.svg'};
}));
const fields=['name','role','date','description'];
const experience=jobs.map(j=>fields.map(k=>'exp_'+j.id+'_'+k));
write('data/history',{experience,orgs:jobs.map(j=>j.id),schools:schools.map(s=>s.id),
  logos:Object.fromEntries([...jobs,...schools].map(j=>[j.id,asset(j.logo)||'/mark.svg']))});
mkdirSync('src/lib/locales',{recursive:true});
for(const {code} of read('src/lib/data/languages')){
  const d={...read('content/interface/en'),...read('content/interface/'+code)};
  function local(key,value){
    assert(value?.en?.trim(),'Missing English for '+key);
    d[key]=value[code]?.trim()||value.en;
  }
  for(const [key,val] of Object.entries(profile)){
    if(key!=='photo')local(key,val);
  }
  d.photo=asset(profile.photo)||'/images/parth.webp';
  for(const p of projects){
    local('project_'+p.id+'_title',p.title);
    local('project_'+p.id+'_desc',p.description);
  }
  jobs.forEach((j,i)=>fields.forEach((k,n)=>local(experience[i][n],j[k])));
  for(const s of schools){
    local('edu_'+s.id+'_institute',s.name);
    local('edu_'+s.id+'_degree',s.degree);
  }
  write('locales/'+code,d);
}
const music=read('content/music');
assert(music.tracks.length);
for(const track of music.tracks){
  track.color ||= "#ed3636";
  assert(/^#[a-f0-9]{6}$/i.test(track.color));
  track.hour ??= -1;
  assert(Number.isInteger(track.hour) && track.hour>=-1 && track.hour<24);
  assert(track.title.trim()&&track.artist.trim()&&/^[\w-]{11}$/.test(track.video),'Check mixtape title, artist and YouTube video ID');
}
write('data/music',music);
