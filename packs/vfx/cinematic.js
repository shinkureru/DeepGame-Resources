// Original high-resolution Canvas composition; Proton supplies the bounded particle simulation.
// One caller-owned simulation clock, logical viewport 800x460, no listeners or RAF inside.
export const cinematicEffects=Object.freeze({
 slash:{name:'Solar crescent',duration:1.15,color:'#ffc46b',core:'#fff9d8',sound:'slash'},
 lightning:{name:'Celestial lightning',duration:1.5,color:'#72caff',core:'#effcff',sound:'arc'},
 plasma:{name:'Void rupture',duration:1.35,color:'#b388ff',core:'#f7eaff',sound:'impact'},
 rune:{name:'Astral seal',duration:2.3,color:'#6cf2cf',core:'#eafff8',sound:'arc'},
 heal:{name:'Dawn restoration',duration:1.85,color:'#9df6aa',core:'#f0ffd8',sound:'heal'},
 fire:{name:'Phoenix burst',duration:1.4,color:'#ff763f',core:'#fff3a2',sound:'impact'}
});
const TAU=Math.PI*2,CX=400,CY=275,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=x=>1-(1-clamp(x))**3;
const arc=(c,x,y,r,a,b,sy=1)=>{c.beginPath();c.ellipse(x,y,Math.max(1,r),Math.max(1,r*sy),0,a,b);};
function line(c,points,color,width,alpha=1){c.save();c.globalAlpha=clamp(alpha);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.restore();}
function glow(c,x,y,r,color,alpha){if(r<=0)return;c.save();c.globalAlpha=clamp(alpha);const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(.25,color+'95');g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();}
function ring(c,x,y,r,sy,color,alpha,width=2){c.save();c.globalAlpha=clamp(alpha);c.strokeStyle=color;c.lineWidth=width;arc(c,x,y,r,0,TAU,sy);c.stroke();c.restore();}
function diamond(c,x,y,r,color,alpha){c.save();c.globalAlpha=clamp(alpha);c.fillStyle=color;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.42,y);c.lineTo(x,y+r);c.lineTo(x-r*.42,y);c.closePath();c.fill();c.restore();}
function bolt(c,x,y,u,color,core){const pts=Array.from({length:14},(_,i)=>[CX+(i===0||i===13?0:Math.sin(i*45.3+Math.floor(u*32)*1.3)*45*(1-i/18)),y+(CY-y)*i/13]);line(c,pts,color,18,.18);line(c,pts,color,7,.65);line(c,pts,core,2.6,.95);for(let i=3;i<12;i+=3){const [px,py]=pts[i];line(c,[[px,py],[px+Math.sin(i*3)*75,py+28],[px+Math.sin(i*4)*108,py+60]],color,1.8,.7)}}
function crescent(c,u,color,core) {
 const p=ease(u*2.3),fade=clamp((1-u)/.58),a=-2.7+p*2.25,b=a+2.45;
 c.save();c.translate(CX,CY-40);c.rotate(-.36);c.scale(1,.68);
 for(let j=5;j>=0;j--){c.globalAlpha=fade*(j===0?.93:.09);c.strokeStyle=j===0?core:color;c.lineWidth=j===0?5:j*9;arc(c,0,0,170+j*1.6,a,b);c.stroke();}
 c.globalAlpha=fade*.92;const g=c.createLinearGradient(-155,-120,165,125);g.addColorStop(0,color+'00');g.addColorStop(.4,color);g.addColorStop(.78,core);g.addColorStop(1,color+'00');c.fillStyle=g;
 c.beginPath();for(let i=0;i<=65;i++){const q=i/65,ang=a+(b-a)*q,rr=168+13*Math.sin(Math.PI*q)+3*Math.sin(q*20)*Math.sin(Math.PI*q);i?c.lineTo(Math.cos(ang)*rr,Math.sin(ang)*rr):c.moveTo(Math.cos(ang)*rr,Math.sin(ang)*rr);}
 for(let i=65;i>=0;i--){const q=i/65,ang=a+(b-a)*q,rr=168-31*Math.pow(Math.sin(Math.PI*q),.72);c.lineTo(Math.cos(ang)*rr,Math.sin(ang)*rr);}c.closePath();c.fill();
 for(let j=0;j<9;j++){const q=j/9,ang=a+(b-a)*q;line(c,[[Math.cos(ang)*185,Math.sin(ang)*185],[Math.cos(ang-.24)*225,Math.sin(ang-.24)*225]],color,1,fade*.4*Math.sin(Math.PI*q));}
 for(let j=0;j<5;j++){c.globalAlpha=fade*(.45-j*.065);c.strokeStyle=color;c.lineWidth=1.5;arc(c,0,0,190+j*15,a-.2,b-.2-j*.07);c.stroke();}c.restore();
 for(let i=0;i<16;i++){const q=a+(b-a)*i/15;diamond(c,CX+Math.cos(q)*196,CY-40+Math.sin(q)*135,3+i%3,core,fade*.55);}
}
export function createCinematicEffect(id,{Proton=globalThis.Proton?.default,quality=1}={}){
 const spec=cinematicEffects[id];if(!spec||!Proton)throw new Error('Valid effect and Proton are required');
 const engine=new Proton(),emitter=new Proton.Emitter();quality=clamp(Number(quality)||1,.3,1);
 emitter.rate=new Proton.Rate(new Proton.Span(Math.round(95*quality)),new Proton.Span(.1));
 emitter.addInitialize(new Proton.Mass(1),new Proton.Radius(.7,2.8),new Proton.Life(.35,1.15),new Proton.Velocity(new Proton.Span(.9,3.8),new Proton.Span(0,360),'polar'));
 emitter.addBehaviour(new Proton.Alpha(1,0),new Proton.Scale(1,.18),new Proton.Gravity(.45));
 emitter.p.set(CX,CY-32);engine.addEmitter(emitter);let t=0,emitted=false,disposed=false;
 const trigger=id==='lightning'?.43:id==='rune'?.25:.09;
 return {
 spec,get time(){return t;},get done(){return disposed||t>=spec.duration;},get count(){return disposed?0:engine.getCount();},
 step(dt=1/60){if(disposed||t>=spec.duration)return;dt=clamp(Number(dt)||0,0,.05);t+=dt;if(!emitted&&t>=trigger){emitter.emit('once');emitted=true;}engine.emittersUpdate(dt);},
 draw(c){if(disposed||t>=spec.duration)return;const u=clamp(t/spec.duration),f=clamp((1-u)*2),r=35+ease(u)*225,{color,core}=spec;
 c.save();c.globalCompositeOperation='lighter';
 if(id==='slash'){glow(c,CX,CY-28,160,color,.15*f);crescent(c,u,color,core);ring(c,CX,CY+40,r,.17,color,.6*f,2);}
 if(id==='lightning'){const charge=clamp(t/.43),flash=t>.43?clamp(1-(t-.43)*2.7):0;ring(c,CX,CY+18,90+charge*25,.24,color,.75*f,2);ring(c,CX,CY+18,120,.24,core,.35*f,1);for(let j=0;j<10;j++){const a=j*TAU/10+t;diamond(c,CX+Math.cos(a)*110,CY+18+Math.sin(a)*27,5,color,f);}if(flash){glow(c,CX,CY,150,color,flash*.75);bolt(c,0,25,u,color,core);ring(c,CX,CY+20,30+230*ease((t-.43)/1.1),.23,color,flash,4);}else if(t<.43){glow(c,CX,CY,100,color,.2*charge);}}
 if(id==='plasma'||id==='fire'){const rr=25+ease(u)*177;glow(c,CX,CY-25,rr*1.35,color,.5*f);for(let j=0;j<5;j++)ring(c,CX,CY-25,rr+j*16,.9-j*.12,j===0?core:color,f*(.9-j*.12),j===0?4:2);for(let j=0;j<25;j++){const a=j*TAU/25+t*.6;line(c,[[CX+Math.cos(a)*rr*.55,CY-25+Math.sin(a)*rr*.55],[CX+Math.cos(a)*rr*(1.06+j%3*.13),CY-25+Math.sin(a)*rr*(1.06+j%3*.13)]],j%3?color:core,1+j%3,f*.72);}}
 if(id==='rune'||id==='heal'){glow(c,CX,CY+20,150,color,.13*f);const rr=136*ease(u*4);for(let j=0;j<3;j++)ring(c,CX,CY+14,rr+j*14,.29,j===1?core:color,f*.85,2);for(let i=0;i<12;i++){const a=i*TAU/12+t*.38;const x=CX+Math.cos(a)*rr,y=CY+14+Math.sin(a)*rr*.29;diamond(c,x,y,9,color,f);line(c,[[x,y],[CX+Math.cos(a+TAU/3)*rr,CY+14+Math.sin(a+TAU/3)*rr*.29]],color,1,f*.35);const v=(u*2+i*.083)%1;diamond(c,x+Math.sin(v*8+i)*12,y-v*160,5*(1-v)+1,core,f*(1-v));}if(id==='heal')ring(c,CX,CY+20-145*u,rr*.74,.25,core,f*.8,3);}
 if(t>=trigger){for(const p of emitter.particles){if(!Number.isFinite(p.p.x)||!Number.isFinite(p.p.y))continue;const size=Math.max(.7,p.radius),a=clamp(p.alpha??1)*f;c.globalAlpha=a;c.fillStyle=color;c.fillRect(p.p.x-size,p.p.y-size,size*2,size*2);line(c,[[p.p.x,p.p.y],[p.p.x-(p.v.x||0)*.025,p.p.y-(p.v.y||0)*.025]],core,1.2,a*.65);}}
 c.restore();},
 destroy(){if(!disposed){disposed=true;engine.destroy();}}
 };
}
