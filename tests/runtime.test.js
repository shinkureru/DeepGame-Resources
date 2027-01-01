import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createPixelEffect,pixelEffects} from '../packs/vfx/pixel.js';
import {createCinematicEffect,cinematicEffects} from '../packs/vfx/cinematic.js';
import {GameMixer,makeSfx,makeAmbience,presets} from '../packs/audio/mixer.js';
const run=(path,context)=>vm.runInContext(fs.readFileSync(new URL(path,import.meta.url),'utf8'),context);
const scope=vm.createContext({console,setTimeout,clearTimeout});
run('../vendor/proton/proton.min.js',scope);
run('../vendor/jsfxr/riffwave.js',scope);run('../vendor/jsfxr/sfxr.js',scope);
for(const key of Object.keys(pixelEffects))test('PixelFX frames and cleanup: '+key,()=>{
 let effect=createPixelEffect(key,{seed:13}),nonzero=0,changes=0,prev='';
 for(let i=0;i<60;i++){effect.step(1/60);const b=effect.pixels();assert.equal(b.length,effect.w*effect.h*4);if(b.some(x=>x!==0))nonzero++;const h=Buffer.from(b).toString('base64');if(h!==prev)changes++;prev=h;}
 assert.ok(nonzero>5);assert.ok(changes>5);effect.restart();assert.equal(effect.time,0);effect.destroy();assert.ok(effect.done);assert.throws(()=>effect.pixels());
});
const gradient={addColorStop(){}};
const draw=new Proxy({createRadialGradient:()=>gradient,createLinearGradient:()=>gradient},{get:(o,k)=>o[k]??(()=>{})});
for(const key of Object.keys(cinematicEffects))test('Cinematic live Proton particles: '+key,()=>{
 const e=createCinematicEffect(key,{Proton:scope.Proton.default,quality:.55});let peak=0;for(let i=0;i<250&&!e.done;i++){e.step(1/60);e.draw(draw);peak=Math.max(peak,e.count);}
 assert.ok(peak>0&&peak<=95);assert.ok(e.done);e.destroy();e.destroy();assert.equal(e.count,0);
});
for(const key of Object.keys(presets))test('jsfxr actual WAV: '+key,()=>{
 const url=makeSfx(scope.jsfxr,key),buf=Buffer.from(url.split(',')[1],'base64');
 assert.equal(buf.toString('ascii',0,4),'RIFF');assert.equal(buf.toString('ascii',8,12),'WAVE');assert.ok(buf.length>500);assert.equal(buf.readUInt32LE(40),buf.length-44);assert.ok(buf.subarray(44).some(x=>x!==0));
});
test('Noise ambience WAV and distinct layers',()=>{const a=makeAmbience('wind'),b=makeAmbience('storm');assert.notEqual(a,b);const wave=Buffer.from(a.split(',')[1],'base64');assert.equal(wave.readUInt32LE(24),16000);assert.equal(wave.readUInt32LE(40),96000);assert.equal(wave.readInt16LE(44),0);assert.equal(wave.readInt16LE(wave.length-2),0);});
class MockHowl {
 static all=[];constructor(config){this.config=config;this.handlers={};this.ids=new Map();this.counter=300;MockHowl.all.push(this);}
 on(k,cb){this.handlers[k]=cb;}once(k,cb){this.on(k,cb);}
 load(){queueMicrotask(()=>this.handlers.load?.());}duration(){return 4;}
 play(id){id=id??++this.counter;this.ids.set(id,{playing:true,vol:0});return id;}
 fade(a,b,t,id){this.volume(b,id);}
 volume(v,id){if(id===undefined){return this.ids.get(v)?.vol??0;}if(this.ids.has(id))this.ids.get(id).vol=v;return this;}
 stop(id){if(id===undefined)this.ids.clear();else this.ids.delete(id);}
 pause(id){if(this.ids.has(id))this.ids.get(id).playing=false;}
 seek(){}unload(){this.ids.clear();this.unloaded=true;}
}
test('Mixer gesture gate, bounded voices, lifecycle and owner-only cleanup',async()=>{
 const m=new GameMixer({Howl:MockHowl,jsfxr:scope.jsfxr,getURL:{createObjectURL:()=> 'blob:test',revokeObjectURL:()=>{} }});
 assert.equal(m.play('slash'),false);assert.equal(m.stats.ambient,0);m.enable();m.enable();assert.equal(m.stats.ambient,2);
 for(let i=0;i<25;i++){m.play(Object.keys(presets)[i%5]);}assert.ok(m.stats.voices<=8);
 m.setScene('boss');m.setLevel('master',.4);assert.equal(m.stats.scene,'boss');
 await m.loadTrack('calm',{name:'own.wav',size:5000});assert.equal(m.startTracks(),true);m.pause();assert.equal(m.play('arc'),false);m.resume();m.disable();assert.equal(m.stats.ambient,0);assert.equal(m.stats.voices,0);m.destroy();assert.equal(m.stats.tracks,0);
 assert.ok(MockHowl.all.every(h=>h.unloaded));
});
test('Bundled atlas geometry, digest, full RGBA scanlines and alpha content',async()=>{
 const {createHash}=await import('node:crypto'),{inflateSync}=await import('node:zlib');
 const meta=JSON.parse(fs.readFileSync(new URL('../packs/atlases/slash.json',import.meta.url)));
 const png=fs.readFileSync(new URL('../packs/atlases/slash.png',import.meta.url));
 assert.equal(createHash('sha256').update(png).digest('hex'),meta.sha256);
 assert.equal(png.readUInt32BE(16),meta.width);assert.equal(png.readUInt32BE(20),meta.height);assert.equal(png[25],6);
 let cursor=8,chunks=[];while(cursor<png.length){const n=png.readUInt32BE(cursor),type=png.toString('ascii',cursor+4,cursor+8);if(type==='IDAT')chunks.push(png.subarray(cursor+8,cursor+8+n));cursor+=12+n;}
 const scan=inflateSync(Buffer.concat(chunks)),stride=1+meta.width*4;assert.equal(scan.length,stride*meta.height);
 assert.equal(meta.frames.length,23);
 let nonblank=0;for(const f of meta.frames){assert.ok(f.x+f.w<=meta.width&&f.y+f.h<=meta.height);let live=false;for(let y=f.y;y<f.y+f.h&&!live;y++)for(let x=f.x;x<f.x+f.w;x++)if(scan[y*stride+1+x*4+3]){live=true;break;}if(live)nonblank++;}
 assert.ok(nonblank>15);
});
