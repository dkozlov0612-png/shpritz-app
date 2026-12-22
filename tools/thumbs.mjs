// Лёгкие фото для каталога: 480 px, webp
import fs from 'node:fs';import sharp from 'sharp';
fs.mkdirSync('public/thumbs',{recursive:true});let n=0;
for(const p of JSON.parse(fs.readFileSync('public/data/catalog.json'))){if(!p.photo)continue;const o='public/thumbs/'+p.photo.replace(/\.jpg$/,'.webp');if(fs.existsSync(o))continue;try{await sharp('public/photos/'+p.photo).rotate().resize(480,640,{fit:'inside'}).webp({quality:72}).toFile(o);n++}catch(e){console.log('Фото',p.photo,e.message)}}
console.log('Лёгких фото сделано:',n);
