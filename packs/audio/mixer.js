// Single Howler audio owner. No remote audio, no automatic playback, no music bundled.
// User-provided tracks remain in browser memory. The original ambience is non-musical noise.
const clamp=x=>Math.max(0,Math.min(1,Number(x)||0));
export const presets={
 slash:{wave_type:3,p_env_attack:.015,p_env_sustain:.14,p_env_decay:.26,p_base_freq:.45,p_freq_ramp:-.38,p_lpf_freq:.75},
 impact:{wave_type:3,p_env_attack:.005,p_env_sustain:.18,p_env_punch:.4,p_env_decay:.32,p_base_freq:.19,p_freq_ramp:-.39,p_lpf_freq:.35},
 arc:{wave_type:3,p_env_attack:.02,p_env_sustain:.13,p_env_decay:.25,p_base_freq:.7,p_freq_ramp:-.3,p_pha_offset:.18,p_lpf_freq:.8},
 heal:{wave_type:3,p_env_attack:.15,p_env_sustain:.13,p_env_decay:.28,p_base_freq:.8,p_lpf_freq:.32,p_hpf_freq:.15},
 click:{wave_type:3,p_env_attack:.002,p_env_sustain:.055,p_env_decay:.1,p_base_freq:.8,p_lpf_freq:.4}
};
export function makeSfx(api,name){
 if(!presets[name])throw new RangeError('Unknown sound');
 const spec={...new api.Params(),...presets[name],sound_vol:.25,sample_rate:22050,sample_size:16};
 return api.sfxr.toWave(spec).dataURI;
}
export function makeAmbience(kind) {
 const rate=16000,n=rate*3,data=new ArrayBuffer(44+n*2),v=new DataView(data);
 const str=(off,s)=>{for(let i=0;i<s.length;i++)v.setUint8(off+i,s.charCodeAt(i));};
 str(0,'RIFF');v.setUint32(4,36+n*2,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,n*2,true);
 let seed=kind==='storm'?874:341,l=0,m=0;
 for(let i=0;i<n;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=seed/4294967296*2-1;l=l*.97+x*.03;m=m*.995+x*.005;const edge=Math.min(1,i/1000,(n-1-i)/1000),a=kind==='storm'?(l*.42+m*2.2):(l*.32+x*.018);v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,a*edge))*32767),true);}
 let raw='';const b=new Uint8Array(data);for(let i=0;i<b.length;i+=8192)raw+=String.fromCharCode(...b.subarray(i,i+8192));
 return 'data:audio/wav;base64,'+btoa(raw);
}
export class GameMixer {
 constructor({Howl=globalThis.Howl,jsfxr=globalThis.jsfxr,getURL=URL,maxVoices=3,maxTotalVoices=8}={}){
  if(!Howl||!jsfxr)throw new Error('Load Howler and jsfxr first');this.Howl=Howl;this.jsfxr=jsfxr;this.url=getURL;this.maxVoices=Math.max(1,Math.min(8,maxVoices|0));this.maxTotalVoices=Math.max(1,Math.min(16,maxTotalVoices|0));this.sounds=new Map();this.layers=new Map();this.tracks=new Map();this.enabled=false;this.paused=false;this.scene='calm';this.levels={master:.7,ambience:.65,sfx:.65,music:.55};this.generation=0;this.disposed=false;
 }
 #new(src,options={}){return new this.Howl({src:[src],format:['wav'],html5:false,volume:0,...options});}
 enable(){if(this.disposed)return false;if(this.enabled)return true;this.enabled=true;for(const key of ['wind','storm']){const howl=this.#new(makeAmbience(key),{loop:true,pool:1});this.layers.set(key,{howl,id:howl.play()});}this.#apply();return true;}
 disable(){this.enabled=false;this.generation++;for(const item of [...this.layers.values(),...this.tracks.values()]){item.howl.stop();item.id=null;}for(const item of this.sounds.values()){item.howl.stop();item.ids.clear();}for(const item of this.layers.values())item.howl.unload();this.layers.clear();}
 setLevel(key,value){if(!(key in this.levels))throw new RangeError('Unknown bus');this.levels[key]=clamp(value);this.#apply();}
 setScene(scene){if(!['calm','combat','boss'].includes(scene))throw new RangeError('Unknown scene');this.scene=scene;this.#apply();}
 #apply(){
  const r={calm:[.6,.0],combat:[.25,.65],boss:[.12,1]}[this.scene],gain=this.enabled&&!this.paused?this.levels.master:0;
  for(const [i,key] of ['wind','storm'].entries()){const item=this.layers.get(key);if(item&&item.id!=null)item.howl.fade(item.howl.volume(item.id),gain*this.levels.ambience*r[i]*.65,220,item.id);}
  for(const [key,item] of this.tracks){if(item.id!=null){const target=key==='calm'?(1-r[1]):r[1];item.howl.fade(item.howl.volume(item.id),gain*this.levels.music*target*.65,300,item.id);}}
  for(const item of this.sounds.values())for(const id of item.ids)item.howl.volume(gain*this.levels.sfx*.55,id);
 }
 prepare(name){if(this.disposed||!presets[name])throw new Error('Unavailable sound');let item=this.sounds.get(name);if(!item){const howl=this.#new(makeSfx(this.jsfxr,name),{pool:this.maxVoices});item={howl,ids:new Set()};howl.on('end',id=>item.ids.delete(id));howl.on('playerror',id=>item.ids.delete(id));howl.on('loaderror',()=>item.ids.clear());this.sounds.set(name,item);}return item;}
 play(name){if(!this.enabled||this.paused||this.disposed)return false;if(!presets[name])return false;
  const item=this.prepare(name);
  if([...this.sounds.values()].reduce((n,x)=>n+x.ids.size,0)>=this.maxTotalVoices){const oldest=[...this.sounds.values()].find(x=>x.ids.size);const first=oldest.ids.values().next().value;oldest.howl.stop(first);oldest.ids.delete(first);}if(item.ids.size>=this.maxVoices){const id=item.ids.values().next().value;item.howl.stop(id);item.ids.delete(id);}const id=item.howl.play();item.ids.add(id);item.howl.volume(this.levels.master*this.levels.sfx*.55,id);return true;
 }
 async loadTrack(key,file){
  if(this.disposed)throw new Error('Disposed');if(!['calm','combat'].includes(key)||!file||file.size>20*1024*1024)throw new Error('Choose an authorized audio file under 20 MB');
  const ext=file.name.split('.').pop().toLowerCase();if(!['wav','mp3','ogg','m4a','aac','flac','webm','opus'].includes(ext))throw new Error('Unsupported local audio type');
  this.removeTrack(key);const url=this.url.createObjectURL(file);const howl=this.#new(url,{format:[ext],loop:true,pool:1,preload:false});const item={howl,url,id:null,loaded:false};this.tracks.set(key,item);
  try{await new Promise((resolve,reject)=>{item.cancel=()=>reject(new Error('Track replaced or removed'));howl.once('load',resolve);howl.once('loaderror',(_id,e)=>reject(new Error(String(e))));howl.load();});if(this.tracks.get(key)!==item)throw new Error('Track replaced');item.loaded=true;return howl.duration();}
  catch(e){if(this.tracks.get(key)===item)this.removeTrack(key);throw e;}
 }
 startTracks(){if(!this.enabled||this.paused||!this.tracks.size)return false;
  const items=[...this.tracks.values()];if(items.some(i=>!i.loaded))return false;
  if(items.length===2&&Math.abs(items[0].howl.duration()-items[1].howl.duration())>.08)throw new Error('Layered loops must have the same duration (within 80 ms).');
  for(const item of items){item.howl.stop();item.id=item.howl.play();item.howl.seek(0,item.id);}this.#apply();return true;}
 removeTrack(key){const item=this.tracks.get(key);if(!item)return;this.tracks.delete(key);item.cancel?.();item.howl.unload();this.url.revokeObjectURL(item.url);}
 pause(){if(this.paused)return;this.paused=true;for(const item of [...this.layers.values(),...this.tracks.values()])if(item.id!=null)item.howl.pause(item.id);for(const item of this.sounds.values()){item.howl.stop();item.ids.clear();}}
 resume(){if(!this.paused)return;this.paused=false;if(this.enabled){for(const item of [...this.layers.values(),...this.tracks.values()])if(item.id!=null)item.howl.play(item.id);}this.#apply();}
 get stats(){return {enabled:this.enabled,paused:this.paused,scene:this.scene,ambient:this.layers.size,tracks:this.tracks.size,voices:[...this.sounds.values()].reduce((a,x)=>a+x.ids.size,0),loadedSfx:[...this.sounds.values()].filter(x=>x.howl.state?.()==='loaded').length,activeAmbience:[...this.layers.values()].filter(x=>x.id!=null&&x.howl.playing?.(x.id)).length,playingTracks:[...this.tracks.values()].filter(x=>x.id!=null&&x.howl.playing?.(x.id)).length,layerVolumes:Object.fromEntries([...this.layers].map(([k,v])=>[k,v.id!=null?v.howl.volume(v.id):0]))};}
 destroy(){if(this.disposed)return;this.disable();for(const k of [...this.tracks.keys()])this.removeTrack(k);for(const item of this.sounds.values())item.howl.unload();this.sounds.clear();this.disposed=true;}
}
