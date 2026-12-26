// 師父の世界の、筆あと・木の札・ひげの絵を作るスクリプト。ブラウザの中で 1 回だけ描いて、src/assets/scenes/sifu/ に書き出す（動かし方：node tools/try.cjs scripts/bake/sifu-brush.js）
const c = document.createElement('canvas'), gl = c.getContext('webgl2', { premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false });
const VS = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
const HEAD = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform vec2 size; uniform vec3 ink; uniform float seed, wear, kind;
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float hair(float x,float v){ return .42*n2(vec2(x*.30+seed*7.,v*17.+seed))+.33*n2(vec2(x*.55+seed*3.,v*46.))+.25*n2(vec2(x*.9,v*118.+seed*9.)); }`;
const STROKE = HEAD + `
void main(){ float L=size.x/size.y, x=uv.x*L, v=uv.y; v += .035*sin(x*.9+seed*5.)*(kind<.5?1.:.4);
  float up=.05+.06*n2(vec2(x*.9,1.+seed))+.035*n2(vec2(x*7.,5.+seed)), dn=.05+.06*n2(vec2(x*.8,9.+seed))+.035*n2(vec2(x*6.,13.+seed));
  float b1=n2(vec2(v*15.,seed*3.)), b2=n2(vec2(v*58.,seed*3.+3.)), a0=.05+.22*b1*b1+.07*b2, a1=L-(.05+wear*(1.25*b1*b1+.40*b2*b2));
  float h=hair(x,v), h1=hair(x,v+.006), dry=pow(smoothstep(.25,1.,x/L),1.5), th=mix(-.3,mix(.1,.56,wear),dry);
  float a=smoothstep(a0,a0+.03,x)*smoothstep(a1,a1-.07,x)*smoothstep(dn,dn+.02,v)*smoothstep(1.-up,1.-up-.02,v)*smoothstep(th,th+.07,h);
  float relief=(h1-h)*5., rim=exp(-max(0.,x-a0)*7.)*.22+exp(-(v-dn)*26.)*.16-exp(-(1.-up-v)*22.)*.14;
  vec3 c2=ink*(.70+.62*h+relief*.8+rim)+.05*max(0.,relief)*vec3(1.,.9,.8);
  o=vec4(pow(clamp(c2,0.,1.),vec3(.4545)),a); }`;
// 白い字に重ねる、筆のかすれ（抜ける所だけ、透ける）
const SCRATCH = HEAD + `
void main(){ float L=size.x/size.y; vec2 q=vec2(uv.x*L,uv.y); q=mat2(.99,-.139,.139,.99)*q; float h=.55*n2(vec2(q.x*.8+seed,q.y*34.))+.45*n2(vec2(q.x*1.5,q.y*88.+seed)), g=n2(vec2(q.x*.7+seed*3.,q.y*3.2)); float a=smoothstep(.27,.37,h+.5*(g-.5)); o=vec4(vec3(1.),a); }`;
// 木の札：木目に沿った絵筆のあと。ふちは、少し明るく、角はまるい
const PLATE = HEAD + `
void main(){ vec2 s=size/min(size.x,size.y); vec2 q=uv*s; bool tall=size.y>size.x; float x=tall?q.y:q.x, v=tall?q.x:q.y; vec2 e=min(q,s-q); float R=.055, r=length(max(vec2(R)-e,0.)), wob=.012*(n2(q*9.+seed)-.5)+.006*(n2(q*31.)-.5), edge=min(min(e.x,e.y),R-r+.0)+wob; float a=smoothstep(.012,.020,edge);
  float g=.5*n2(vec2(x*.9+seed,v*7.+.35*sin(x*1.7+seed*4.)+.5*n2(vec2(x*1.3,seed))))+.3*n2(vec2(x*1.4,v*21.+seed))+.2*n2(vec2(x*3.,v*52.)); float dab=n2(vec2(x*1.8+seed*5.,v*2.6)); g=floor(g*7.+dab*1.6)/7.;
  vec3 c2=ink*(.58+.72*g); c2*=1.+.55*smoothstep(.055,.02,edge)*step(.5,uv.y+uv.x*.35-.1); c2*=1.-.42*smoothstep(.05,.02,edge)*step(uv.y+uv.x*.3,.42); vec2 hole=tall?vec2(s.x*.5,s.y-.13):vec2(-9.); float d=length(q-hole); c2*=mix(1.,.12,smoothstep(.040,.032,d)); c2*=1.+.5*smoothstep(.055,.045,d)*smoothstep(.034,.042,d);
  o=vec4(pow(clamp(c2,0.,1.),vec3(.4545)),a); }`;
// 白いひげ：3 本の束。先は、筆のように割れる
const BEARD = HEAD + `
void main(){ vec2 p=vec2(uv.x-.5,1.-uv.y); vec4 acc=vec4(0.); for(int k=0;k<3;k++){ float f=float(k), s=k==0?-1.:k==1?1.:0., t=p.y/(k==2?1.:.80), cx=s*(.17-.05*t)+.02*sin(t*5.+f*2.), w=(k==2?.24:.19)*(1.-.52*t); float u=(p.x-cx)/w; if(abs(u)>.5||t>1.) continue; float n=.62*n2(vec2(u*9.+f*7.,t*.9))+.38*n2(vec2(u*24.+f*3.,t*1.4)); if(t>1.-.55*n) continue; float cut=smoothstep(.5,.42,abs(u)); vec3 c2=ink*(.62+.55*n-.18*abs(u)*2.); acc=mix(acc,vec4(c2,1.),cut); } o=vec4(pow(acc.rgb/max(acc.a,.001),vec3(.4545)),acc.a); }`;
const make = fs => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); return p; };
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
const P = { stroke: make(STROKE), scratch: make(SCRATCH), plate: make(PLATE), beard: make(BEARD) }, files = {}, sheet = put(1480, 1180); sheet.fillStyle = '#4a3a34'; sheet.fillRect(0, 0, 1480, 1180); let y = 8, x = 8, row = 0;
const lin = hex => [1, 3, 5].map(i => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
const bake = (name, kind, w, h, ink, { seed = 1, wear = .8, k = 0, q = .9 } = {}) => { c.width = w; c.height = h; gl.viewport(0, 0, w, h); const p = P[kind]; gl.useProgram(p); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'p'), 2, gl.FLOAT, false, 0, 0); const u = n => gl.getUniformLocation(p, n); gl.uniform2f(u('size'), w, h); gl.uniform3f(u('ink'), ...lin(ink)); gl.uniform1f(u('seed'), seed); gl.uniform1f(u('wear'), wear); gl.uniform1f(u('kind'), k); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  const flat = document.createElement('canvas'); flat.width = w; flat.height = h; flat.getContext('2d').drawImage(c, 0, 0); files['assets/scenes/sifu/' + name + '.webp'] = flat.toDataURL('image/webp', q); const s = Math.min(1, 700 / w, 300 / h); if (x + w * s > 1470) { x = 8; y += row + 8; row = 0; } sheet.drawImage(flat, x, y, w * s, h * s); x += w * s + 10; row = Math.max(row, h * s); };
bake('red', 'stroke', 1500, 320, '#c01c1e', { seed: 1.3, wear: .85 }); bake('bone', 'stroke', 1500, 320, '#e6dac4', { seed: 2.7, wear: .85 }); bake('black', 'stroke', 1500, 150, '#1b0e0d', { seed: 4.1, wear: .25, k: 1 });
bake('dab', 'stroke', 560, 130, '#c01c1e', { seed: 5.2, wear: .42, k: 1 }); bake('dab-ink', 'stroke', 560, 130, '#241614', { seed: 6.4, wear: .42, k: 1 }); bake('dab-bone', 'stroke', 560, 130, '#eee4cf', { seed: 7.7, wear: .42, k: 1 }); bake('scratch', 'scratch', 900, 260, '#ffffff', { seed: 1.9 });
bake('tablet', 'plate', 300, 860, '#c98f4c', { seed: 1.2 }); bake('tablet-red', 'plate', 300, 860, '#a5201c', { seed: 2.6 }); bake('plank', 'plate', 860, 200, '#c98f4c', { seed: 3.4 }); bake('plank-red', 'plate', 860, 200, '#a5201c', { seed: 4.8 }); bake('beard', 'beard', 200, 360, '#efe5d3', { seed: 1.4 });
return { files };
