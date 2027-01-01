// node scripts/bake-street.mjs <Chrome>   （原版の 3D から、携帯と低メモリの端末で使う街の絵と奥行きを出力。0.webp は低メモリ用、0.fine.webp はほかの携帯用）
import { build, preview } from 'vite';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { openChrome, sleep } from './lib/chrome.mjs';

/** 写す大きさ・細かい絵・粗い絵・奥行きの絵。どれも 8:9。写す画素は、stage.ts の上限（230 万）より少なくする（超えると、縮めて描かれる） */
const [SHOT, FINE, SMALL, DEEP] = [[1408, 1584], [1152, 1296], [576, 648], [240, 270]];

// ページの部品を載せず、同じ街・照明・カメラを使う。役者と季節の粒は実行時に重ねる。
function take(street, staged, THREE, [wide, high], [across, down]) {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'width:' + wide + 'px;height:' + high + 'px';
  document.body.append(canvas);
  const depth = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexShader: `varying float d;
      void main() {
        vec4 v = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          v = instanceMatrix * v;
        #endif
        v = modelViewMatrix * v;
        d = -v.z;
        gl_Position = projectionMatrix * v;
      }`,
    fragmentShader: 'varying float d; void main(){ gl_FragColor=vec4(vec3(clamp(1.0/d, 0.0, 1.0)),1.0); }',
  });
  const buffer = new THREE.WebGLRenderTarget(across,down);
  const raw = new Uint8Array(across*down*4);
  let at = 0, stage, gl, request = true;
  const world = staged({
    ...street, wide: 'all',
    moods: street.moods.map(item => ({
      // 光の筋は、携帯では描かない（大きな窓で写すと付いて、昼の街が霞む）
      ...item, sway: 0, rays: 0, ride: undefined, grade: { ...item.grade, aside: [0,0,0,0] },
      shots: item.shots.map(shot => ({...shot, fov: shot.fov * 1.43})),
      enter(scene) {
        item.enter(scene);
        scene.traverse(part => { if (part.isPoints) part.visible = false; });
      },
    })),
    async build(place) {
      stage = place;
      await street.build(place, true);
      place.scene.onAfterRender = r => { gl = r; };
      place.each(now => {
        if (!request || Math.abs(now.chapter - at) > .0001) return;
        request = false;
        queueMicrotask(() => {
          try {
            const {scene,camera} = stage;
            const color = canvas.toDataURL();
            const old = gl.getRenderTarget();
            scene.overrideMaterial = depth;
            gl.setRenderTarget(buffer);
            gl.render(scene, camera);
            gl.readRenderTargetPixels(buffer,0,0,across,down,raw);
            gl.setRenderTarget(old);
            scene.overrideMaterial = null;
            window.shot = {color, size: [canvas.width, canvas.height], depth: Array.from(raw.filter((_,i)=>i%4===0))};
          } catch (e) { window.failure = String(e); }
        });
      });
    },
  });
  window.snap = chapter => { window.shot=null; at=chapter; request=true; };
  world.run(canvas,()=>at,e=>{window.failure=e.stack||String(e)},()=>{});
}

/** 手前の物の奥行きを、まわりへ 2 マス広げる。細い物（ギターの首・草）の途中に奥の奥行きが混ざると、ずらしたときに、そこだけ曲がる */
function swell(depth, by = 2) {
  const [wide, high] = DEEP, out = Buffer.alloc(wide * high);
  for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) {
    let near = 0;
    for (let b = Math.max(0, y - by); b <= Math.min(high - 1, y + by); b++) for (let a = Math.max(0, x - by); a <= Math.min(wide - 1, x + by); a++) near = Math.max(near, depth[b * wide + a]);
    out[y * wide + x] = near;
  }
  return out;
}

const outDir = 'build/bake-street';
const entry = 'virtual:street';
await build({configFile:false, envDir:false, publicDir:false, logLevel:'error',
  plugins: [{
    name:'street',
    resolveId(id) { if (id === entry) return '\0'+entry; },
    load(id) {
      if(id==='\0'+entry) return [
        "import * as THREE from 'three';",
        "import {street} from '/src/lib/stage/last/street.ts';",
        "import {staged} from '/src/lib/stage/stage.ts';",
        '('+take+')(street,staged,THREE,'+JSON.stringify(SHOT)+','+JSON.stringify(DEEP)+');',
      ].join('\n');
    },
  }],
  build:{outDir,assetsInlineLimit:0,rolldownOptions:{input:entry,output:{entryFileNames:'street.js'}}},
});
writeFileSync(outDir+'/index.html','<!doctype html><script type="module" src="./street.js"></script>');
const server = await preview({configFile:false,envDir:false,logLevel:'error',build:{outDir},preview:{host:'127.0.0.1',port:0}});
let browser;
try {
  browser = await openChrome(process.argv[2],18482);
  const {send,run} = browser;
  await send('Page.enable');
  await send('Network.enable');
  await send('Network.setBlockedURLs',{urls:['https://*']});
  await send('Emulation.setDeviceMetricsOverride',{width:SHOT[0],height:SHOT[1],deviceScaleFactor:1,mobile:false});
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await send('Page.addScriptToEvaluateOnNewDocument',{source:"addEventListener('error',e=>window.failure=e.error?.stack||e.message);addEventListener('unhandledrejection',e=>window.failure=e.reason?.stack||String(e.reason))"});
  await send('Page.navigate',{url:'http://127.0.0.1:'+server.httpServer.address().port+'/'});
  const path = resolve('src/assets/street');
  mkdirSync(path,{recursive:true});
  for(let chapter=0;chapter<6;chapter++){
    if(chapter)await run('snap('+chapter+')');
    const limit = Date.now()+45000;
    while(!await run('Boolean(window.shot)')){
      const error=await run('window.failure');
      if(error||Date.now()>limit) throw Error(error || 'street '+chapter);
      await sleep(70);
    }
    const {color,depth,size}=await run('shot');
    if(String(size)!==String(SHOT)) throw Error('描かれた大きさが違う '+size);
    const whole=Buffer.from(color.split(',')[1],'base64'), made=[];
    for(const [name,to] of [['.webp',SMALL],['.fine.webp',FINE]]){
      const baked=await sharp(whole).resize(...to).webp({quality:80}).toBuffer();
      writeFileSync(path+'/'+chapter+name,baked);
      made.push(baked.length);
    }
    const map=await sharp(swell(depth),{raw:{width:DEEP[0],height:DEEP[1],channels:1}}).flip().blur(0.8).greyscale().png().toBuffer();
    writeFileSync(path+'/'+chapter+'.png',map);
    console.log(chapter,...made,map.length,Math.max(...depth));
  }
}finally{await browser?.close();await server.close()}
