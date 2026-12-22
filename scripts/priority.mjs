// Let the cover and stylesheet load before the route's optional JS chunks.
// Keep the SvelteKit runtime and application entry points preloaded.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
for(const path of readdirSync('build',{recursive:true})){
  if(!path.endsWith('index.html'))continue;
  const file='build/'+path;
  const html=readFileSync(file,'utf8');
  if(!html.includes('/images/issue.webp'))continue;
  writeFileSync(file,html.replace(/<link [^>]*rel="modulepreload"[^>]*>/g,
    tag=>tag.includes('/entry/') ? tag : ''));
}
