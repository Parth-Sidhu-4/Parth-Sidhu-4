import { readFileSync, writeFileSync } from 'node:fs';
const read = name => JSON.parse(readFileSync('src/lib/'+name+'.json','utf8'));
const { home, name, description } = read('data/site');
const en = read('locales/en');
const { experience, schools } = read('data/history');
const projects = read('data/projects');
const writing = read('data/writing');
const profiles = read('data/socials').filter(s => ['GitHub','LinkedIn'].includes(s.name));
function line(value) {
  if (typeof value !== 'string') throw Error('Missing profile text');
  return value.replace(/\s+/g,' ').trim();
}
const link = (label,url) => '['+line(label).replace(/([\[\]])/g,'\\$1')+']('+url+')';
const entry = item => link(item.title,home+'read/'+item.id+'/');
const intro = ['# '+name,'','> '+line(description),'','## Profile','',
  '- '+link('Portfolio',home), ...profiles.map(s=>'- '+link(s.name,s.url))];
const works = ['','## Writing','', '- '+link('Poems and articles',home+'writing/'),
  ...writing.map(w=>'- '+entry(w)+' ('+w.lang+')')];
const summary = [...intro,'- '+link('Detailed professional profile',home+'llms-full.txt'),
  '','## Projects','', ...projects.map(p=>'- '+entry(p)+' ('+line(p.category)+')'),...works];
const full = [...intro,'','## Education','',
  ...schools.map(id=>'- '+line(en['edu_'+id+'_institute'])+' · '+line(en['edu_'+id+'_degree'])),
  '','## Experience','',
  ...experience.flatMap(([org,role,date,desc])=>['### '+line(en[role])+' at '+line(en[org]),'',line(en[date]),'',line(en[desc]),'']),
  '## Skills','',...read('data/skills').map((s,i)=>'- **'+line(en['skill_cat'+(i+1)+'_name'])+'** · '+line(s)),
  '','## Projects','',
  ...projects.flatMap(p=>['### '+entry(p),'',line(en['project_'+p.id+'_desc']),'',
    [p.category,p.tools].filter(Boolean).map(line).join(' · '),...(p.url?['',link('View project',p.url)]:[]),'']),
  ...works];
for (const [file,lines] of [['llms.txt',summary],['llms-full.txt',full]]) {
  writeFileSync('build/'+file,lines.join('\n')+'\n');
}
