// Only optimize published copies. Keep the source art intact for future builds.
import sharp from 'sharp';
import {readFileSync,writeFileSync} from 'node:fs';
for(const name of ['cover','unmasked','plates']){
  const path='build/images/'+name+'.webp';
  const original=readFileSync(path);
  const output=await sharp(original).webp({quality:name==='cover'?81:78,effort:5}).toBuffer();
  if(output.length<original.length)writeFileSync(path,output);
}
for(const name of ['iitm','gsv','encap']){
  const path='build/logos/'+name+'.png';
  const original=readFileSync(path);
  const output=await sharp(original).resize(256,256,{fit:'inside',withoutEnlargement:true}).png({palette:true}).toBuffer();
  if(output.length<original.length)writeFileSync(path,output);
}
