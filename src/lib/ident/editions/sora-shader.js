// SORA STUDIO の標志のうち、シェーダーが受け持つところ。
// 1. 明かり：2 枚目の絵（relief）が、面の向きを画素ごとに持っている。明かりが動くと、毛・木目・糸の凹凸が、そのとおりに明るくなり、陰る。
// 2. 頭：平らな絵のまま、球として回す。リボンは頭より手前なので、別の場所に描いておき、回したあとに重ねる。
// 頭の向きなどの数字は、2 枚目の絵の隅の色で渡す。同じ動きの式を、描く側とここの両方に書かずに済ませるため。

/** 頭：真ん中と、横・縦の半径（舞台の目盛り） */
export const HEAD = [400.3, 305, 95, 87]
/** リボンの場所と、よけておく先。横倒しにして、標志の左の空いた所に置く。1 画素もずれないよう、足す数は 5 の倍数にする */
export const TIE = [312, 356, 180, 122]
export const ASIDE = [350, 790]
/** 数字の升目の 1 辺 */
export const DIAL = 10
/** 渡す数字と、その幅。gx〜gr は木枠ごと、hx〜pitch は頭、sx・sy は木枠ごとの向き、lx・ly は明かり */
export const DIALS = {
  live: [0, 1], gx: [0, 800], gy: [0, 800], gr: [-1, 1],
  hx: [-100, 100], hy: [-100, 100], hw: [0, 2], hh: [0, 2], hr: [-1, 1], yaw: [-1.5, 1.5], pitch: [-1.5, 1.5],
  sx: [-1, 1], sy: [-1, 1], lx: [-2, 2], ly: [-2, 2],
}
/** 木枠の真ん中と、頭が乗っている首の場所 */
export const HEART = [400, 295.8]
export const NECK = [400, 388]

const f = v => v.toFixed(4)
const v2 = (x, y) => `vec2(${f(x)},${f(y)})`
const names = Object.keys(DIALS)
const read = name => `dial(${names.indexOf(name)}.,${DIALS[name].map(f).join()})`

export const shader = `
uniform sampler2D heightMap;
// 絵に焼いてある明かりの向き
const vec3 KEY=vec3(-.519,.599,.609);
float dial(float i,float lo,float hi){
  float size=float(textureSize(heightMap,0).x)/800.;
  vec2 v=floor(texelFetch(heightMap,ivec2(vec2(${f(DIAL)}*(i+.5),${f(DIAL / 2)})*size),0).rg*255.+.5);
  return mix(lo,hi,(v.x*256.+v.y)/65535.);
}
mat2 turned(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec4 on(vec4 top,vec4 under){return top+under*(1.-top.a);}
vec3 facing(vec4 g){vec2 m=(g.rg/g.a*255.-127.5)/127.5;return vec3(m,sqrt(max(.03,1.-dot(m,m))));}
// 焼いてある明かり（KEY、面の向き o）を、いまの明かり（lamp、面の向き n）に差し替える
vec4 shade(vec4 c,vec4 g,vec3 o,vec3 n,vec3 lamp){
  float body=(.55+max(0.,dot(n,lamp)))/(.55+max(0.,dot(o,KEY))),gloss=g.b/g.a;
  // つや：磨いたものほど、小さく鋭く光る
  float tight=mix(8.,64.,gloss*gloss);
  float shine=gloss*(pow(max(0.,dot(n,normalize(lamp+vec3(0.,0.,1.)))),tight)-pow(max(0.,dot(o,normalize(KEY+vec3(0.,0.,1.)))),tight));
  vec3 rgb=c.rgb*mix(1.,min(body,1.),g.a)+.5*max(shine,-.25)*mix(c.rgb,vec3(c.a),.35);
  // 明るくなる分は、白までの残りへ、なだらかに寄せる：白い毛が飛ばず、毛並みが残る
  vec3 room=max(vec3(.001),c.a-rgb);
  rgb+=room*(1.-exp(-.8*max(0.,body-1.)*g.a*c.rgb/room));
  return vec4(clamp(rgb,vec3(0.),vec3(c.a)),c.a);
}
// at の画素を、turn だけ向きを変えて照らした色
vec4 relit(vec2 at,vec2 turn,vec3 lamp){
  vec4 c=textureLod(liveMap,at,0.),g=textureLod(heightMap,at,0.);
  if(g.a<.04)return c;
  vec3 o=facing(g),n=o;
  n.xz=vec2(n.x*cos(turn.x)+n.z*sin(turn.x),n.z*cos(turn.x)-n.x*sin(turn.x));
  n.yz=vec2(n.y*cos(turn.y)-n.z*sin(turn.y),n.z*cos(turn.y)+n.y*sin(turn.y));
  return shade(c,g,o,n,lamp);
}
// 頭の面の向き。p は半径 1 の球の上の点（y は下向き）
vec3 round_(vec3 p){return normalize(vec3(.78*p.x,-.85*p.y,p.z));}
vec4 soraLayer(sampler2D tex,vec2 uv,float t){
  vec2 edge=min(uv,1.-uv);
  float rim=smoothstep(.0,.035,min(edge.x,edge.y));
  if(${read('live')}<.5)return texture(tex,uv)*rim;
  vec2 g=vec2(${read('gx')},${read('gy')}),s=vec2(${read('sx')},${read('sy')}),P=uv*800.;
  mat2 back=turned(-${read('gr')}),there=turned(${read('gr')});
  vec3 lamp=normalize(KEY+vec3(${read('lx')},${read('ly')},0.));
  vec4 col=relit(uv,s,lamp);
  if(P.x<${f(TIE[3] + TIE[1] - ASIDE[0])}&&P.y>${f(ASIDE[1] - TIE[0] - TIE[2])}&&P.y<${f(ASIDE[1] - TIE[0])})col=vec4(0.);
  vec2 q=back*(P-g)+${v2(...HEART)};
  vec2 neck=${v2(...NECK)}+vec2(${read('hx')},${read('hy')}),fat=vec2(${read('hw')},${read('hh')});
  float hr=${read('hr')};
  vec2 h=turned(-hr)*(q-neck)/fat+${v2(...NECK)};
  vec2 e=(h-${v2(HEAD[0], HEAD[1])})/${v2(HEAD[2], HEAD[3])};
  if(dot(e,e)<1.){
    // カメラは、真ん前より少し左上にある。そこから見た、球の面の向き n を解く
    const vec2 lean=vec2(.084,.1434);
    float A=1.+dot(lean,lean),B=dot(e,lean),D=B*B-A*(dot(e,e)-1.);
    float z=(B+sqrt(max(0.,D)))/A;
    // 縁へ近いほど、回す角度を減らす：裏側の、絵のない所は出てこず、毛並みの輪郭もそのまま残る
    vec2 look=vec2(${read('yaw')},${read('pitch')})*smoothstep(.0,.88,z);
    vec3 n=vec3(e-lean*z,z),m=n;
    m.yz=vec2(m.y*cos(look.y)-m.z*sin(look.y),m.y*sin(look.y)+m.z*cos(look.y));
    m.xz=vec2(m.x*cos(look.x)-m.z*sin(look.x),m.x*sin(look.x)+m.z*cos(look.x));
    h=(m.xy+lean*m.z)*${v2(HEAD[2], HEAD[3])}+${v2(HEAD[0], HEAD[1])};
    vec2 at=(there*(turned(hr)*((h-${v2(...NECK)})*fat)+neck-${v2(...HEART)})+g)/800.;
    vec4 c=textureLod(liveMap,at,0.),k=textureLod(heightMap,at,0.);
    if(k.a>.5){
      vec3 o=facing(k);
      col=mix(col,shade(c,k,o,normalize(round_(n)+o-round_(m)),lamp),smoothstep(.02,.2,z));
    }
  }
  vec2 b=q-${v2(TIE[0], TIE[1])};
  if(all(greaterThan(b,vec2(1.)))&&all(lessThan(b,${v2(TIE[2] - 1, TIE[3] - 1)})))col=on(relit(vec2(q.y-${f(ASIDE[0])},${f(ASIDE[1])}-q.x)/800.,s,lamp),col);
  return col*rim;
}
// 前の標志は、編み物の糸を引くように、1 段ずつ、左右かわるがわるにほどけていく。最後に残ったものがある、真ん中の少し下の段から
vec4 soraCut(vec2 uv,float t,vec2 p,float k){
  const float ROWS=19.;
  float row=floor(uv.y*ROWS),side=mod(row,2.)*2.-1.;
  float pull=clamp((t-.004-.0085*abs(row-13.))/.060,0.,1.);
  float x=side>0.?uv.x:1.-uv.x,gone=x-(pull*pull*1.42-.22);
  float whole=smoothstep(.0,.16,gone),v=fract(uv.y*ROWS)-.5;
  v+=.26*(1.-whole)*sin(uv.x*46.+row*2.+t*90.);
  float tall=mix(.10,.5,whole);
  vec2 from=vec2(uv.x-side*.10*(1.-whole)*pull,(row+.5+.5*v/tall)/ROWS);
  vec4 old=textureLod(prevMap,from,0.)*smoothstep(tall,tall*.82,abs(v))*smoothstep(-.20,-.06,gone);
  if(pull<=0.)old=textureLod(prevMap,uv,0.);
  return on(soraLayer(liveMap,uv,t),old);
}`
