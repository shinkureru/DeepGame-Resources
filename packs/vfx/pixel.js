import { createFx, createFrame, clearFrame, composite } from '../../vendor/pixelfx/src/core/fx.js';
import * as slash from '../../vendor/pixelfx/src/fx/melee/sword-slash.js';
import * as rune from '../../vendor/pixelfx/src/fx/arcane/rune-circle.js';
import * as plasma from '../../vendor/pixelfx/src/fx/explosions/plasma-explosion.js';
import * as lightning from '../../vendor/pixelfx/src/fx/lightning/lightning-strike.js';
import * as heal from '../../vendor/pixelfx/src/fx/holy/heal.js';
import * as fire from '../../vendor/pixelfx/src/fx/fire/fireball.js';
export const pixelEffects=Object.freeze({slash,rune,plasma,lightning,heal,fire});
export function createPixelEffect(id,options={}){
 const mod=pixelEffects[id];if(!mod)throw new RangeError('Unknown PixelFX effect');
 const [w,h]=mod.meta.size,[x,y]=mod.meta.origin;
 const frame=createFrame(w,h),bytes=new Uint8ClampedArray(w*h*4);
 let fx=createFx(mod,{...options,x,y});
 let destroyed=false;
 return {meta:mod.meta,w,h,origin:[x,y],
   step(dt=1/60){if(!destroyed)fx.update(Math.max(0,Math.min(.05,Number(dt)||0)));},
   pixels(){if(destroyed)throw new Error('Disposed');clearFrame(frame);fx.draw(frame);return composite(frame,bytes);},
   get done(){return destroyed||fx.done();},get time(){return fx.t;},
   restart(){if(!destroyed)fx=createFx(mod,{...options,x,y});},
   destroy(){destroyed=true;clearFrame(frame);}};
}
