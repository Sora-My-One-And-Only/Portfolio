// 奥日の「光の筆あと」を焼くスクリプト。ボタンの地（streak）と、細い光のひとすじ（wisp）。耳と同じで、先へ行くほど、筋に割れて消える（動かし方：node tools/try.cjs site/scripts/bake/ori-light.js ori-light --size 1100x420 --ground '#1c1450'）
const noise = `float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); } float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }`;
const c = document.createElement('canvas'), gl = c.getContext('webgl2', { preserveDrawingBuffer: true, premultipliedAlpha: false }), files = {};
const run = (name, w, h, body, q) => {
  c.width = w; c.height = h; const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, `#version 300 es\nout vec2 uv; void main(){ uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(uv*2.-1.,0.,1.); }`], [gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float; in vec2 uv; out vec4 o; const vec2 size=vec2(${w}.,${h}.);\n${noise}\n${body}`]]) { const s0 = gl.createShader(t); gl.shaderSource(s0, s); gl.compileShader(s0); if (!gl.getShaderParameter(s0, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s0)); gl.attachShader(p, s0); }
  gl.linkProgram(p); gl.useProgram(p); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, 3); files[`assets/scenes/ori/${name}.webp`] = c.toDataURL('image/webp', q); const s = put(w, h); s.fillStyle = '#241a66'; s.fillRect(0, 0, w, h); s.drawImage(c, 0, 0);
};
/** u：左から右、v：真ん中が 0。thick：半分の太さ（高さに対する割合）、bleed：まわりへ漏れる光 */
const stroke = (thick, split, bleed) => `void main(){ float u=uv.x, v=(uv.y-.5)*2., wob=.05*(noise(vec2(u*3.,2.))-.5)+.02*(noise(vec2(u*9.,5.))-.5); v+=wob; float hd=1.-clamp((u-.022)/.075,0.,1.), head=sqrt(max(1.-hd*hd,0.)), h=${thick}*head*(1.-.12*u)*(1.+.10*(noise(vec2(u*7.,v>0.?3.:8.))-.5));
  float s=v/${thick}, hair=noise(vec2(s*9.+20.,u*2.4))*.55+noise(vec2(s*21.,u*4.+9.))*.45, end=${split}+(1.-${split})*(.15+1.05*hair), d=(abs(v)-h), body=smoothstep(.030,-.030,d)*smoothstep(end,end-.10,u);
  float dry=1.-.55*smoothstep(${split}-.35,1.,u)*smoothstep(.56,.40,hair); body*=dry; float glow=${bleed}*exp(-max(d,0.)*5.5)*smoothstep(.012,.05,u)*smoothstep(1.,${split}-.05,u)*smoothstep(1.,.70,abs(uv.y-.5)*2.); vec3 k=mix(vec3(.62,.75,1.),vec3(.97,.985,1.),smoothstep(.02,-.22,d+.10*(noise(vec2(s*12.,u*3.))-.5))); float a=max(body,glow*(1.-body)); o=vec4(mix(vec3(.42,.56,1.),k,body/max(a,.001)),a); }`;
run('streak', 1024, 192, stroke('.66', '.80', '.42'), 0.9);
run('wisp', 1024, 64, stroke('.20', '.55', '.50'), 0.9);
return { files };
