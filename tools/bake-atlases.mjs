// Offline deterministic transparent PNG atlas exporter of the pinned PixelFX subset.
// No image model, external files, npm dependency, music or engine installation.
import fs from 'node:fs';
import path from 'node:path';
import {deflateSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {createPixelEffect,pixelEffects} from '../packs/vfx/pixel.js';
const args=process.argv.slice(2);
const dir=path.resolve(args[0]||'exports/pixel-atlases');
if(fs.existsSync(dir))throw new Error('Destination already exists. Choose a new directory.');
const crcTable=Uint32Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=(i&1)?0xedb88320^(i>>>1):i>>>1;return i>>>0;});
function chunk(type,data){const t=Buffer.from(type),len=Buffer.alloc(4),crc=Buffer.alloc(4);len.writeUInt32BE(data.length);let c=0xffffffff;for(const b of t)c=crcTable[(c^b)&255]^(c>>>8);for(const b of data)c=crcTable[(c^b)&255]^(c>>>8);crc.writeUInt32BE((c^0xffffffff)>>>0);return Buffer.concat([len,t,data,crc]);}
function png(w,h,rgba){const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(w,0);ihdr.writeUInt32BE(h,4);ihdr[8]=8;ihdr[9]=6;const scan=Buffer.alloc((w*4+1)*h);for(let y=0;y<h;y++)rgba.copy(scan,y*(w*4+1)+1,y*w*4,(y+1)*w*4);return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',deflateSync(scan,{level:9})),chunk('IEND',Buffer.alloc(0))]);}
fs.mkdirSync(dir,{recursive:true});
for(const [id,mod] of Object.entries(pixelEffects)){
 const fps=30,fx=createPixelEffect(id),count=Math.ceil(mod.meta.duration*fps),cols=6,rows=Math.ceil(count/cols),w=fx.w,h=fx.h,aw=w*cols,ah=h*rows;
 if(aw>4096||ah>4096)throw new Error('Atlas dimensions exceed 4096');
 const rgba=Buffer.alloc(aw*ah*4),frames=[];
 for(let i=0;i<count;i++){
  const x=(i%cols)*w,y=Math.floor(i/cols)*h,b=Buffer.from(fx.pixels());
  for(let row=0;row<h;row++)b.copy(rgba,((y+row)*aw+x)*4,row*w*4,(row+1)*w*4);
  frames.push({x,y,w,h,timeMs:Math.round(i*1000/fps),durationMs:Math.round((i+1)*1000/fps)-Math.round(i*1000/fps)});
  fx.step(1/fps);
 }
 const file=id+'.png',bytes=png(aw,ah,rgba);fs.writeFileSync(path.join(dir,file),bytes);fs.writeFileSync(path.join(dir,id+'.json'),JSON.stringify({schema:1,id,source:'patch-gg/pixelfx@5294518ce7c72e48b6100a744596e0acf57f2826',image:file,sha256:createHash('sha256').update(bytes).digest('hex'),width:aw,height:ah,frameSize:[w,h],origin:fx.origin,columns:cols,rows,fps,loop:mod.meta.loop,pixelArt:true,padding:0,frames},null,2)+'\n');fx.destroy();
 console.log(id,count,aw+'x'+ah,bytes.length+' bytes');
}
