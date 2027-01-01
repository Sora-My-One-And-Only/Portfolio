import { makePlates } from './plates.js'
import { editions } from './editions.js'
import { worlds } from './catalog.js'
import { picturesOf } from './pictures.js'
import { onOneSheet } from './onesheet.js'

const pictured = i => picturesOf(worlds[i].key).done
// Only what comes next is fetched; a reel of thirty logos would otherwise ask for everything at once.
const fetchAhead = tape => tape.slice(0,3).every(pictured)

// How long the incoming artwork needs the outgoing exposure. Each director
// controls the timing of the actual reveal in its own drawing and shader.
function overlap(i) {
 if (i === 6 && !editions.return) return .4
 return editions[worlds[i].key]?.overlap ?? .3
}

// Transparent compositing for the projectors without WebGL2.
function flatPlayer(canvas, mask, drawMask) {
 const ctx=canvas.getContext('2d')
 if(!ctx)throw Error('2D canvas unavailable')
 const w=canvas.width
 const outgoing=document.createElement('canvas')
 outgoing.width=outgoing.height=w
 const hold=outgoing.getContext('2d')
 let cached=''
 return Object.assign((index,u,previous=0,light=false,idle=0,spent=0)=>{
   const k=index===0 ? 1 : Math.min(1,u/overlap(index))
   function paint(i,phase,rest){
     drawMask(i,phase,light,true,phase+rest)
     if(i===1&&!editions.strand){
       ctx.fillStyle='#90a7b7'
       ctx.beginPath();ctx.arc(w*.5,w*.375,w*.29,0,2*Math.PI);ctx.fill()
     }
     ctx.drawImage(mask,0,0)
   }
   ctx.clearRect(0,0,w,w)
   if(k===1){paint(index,u,idle);return}
   const enter=editions[worlds[index].key]?.enter2d
   if(enter) {
     const key=[previous,light,spent].join()
     if(previous>=0&&cached!==key){
       paint(previous,1,spent)
       hold.clearRect(0,0,w,w)
       hold.drawImage(canvas,0,0)
       ctx.clearRect(0,0,w,w)
       cached=key
     }
     drawMask(index,u,light,true,u+idle)
     ctx.save()
     enter(ctx,outgoing,mask,k,light)
     ctx.restore()
     return
   }
   if(previous<0)ctx.drawImage(outgoing,0,0)
   else paint(previous,1,spent)
   ctx.save()
   ctx.translate(w*.5,w*.5)
   const edge=(k-.5)*w*1.62
   const path=new Path2D()
   for(let j=-16;j<16;j++){
     const x=edge+w*.07*Math.sin(index+j*.76)
     path.rect(-w,j*w/20,w+x,w/20+1)
   }
   ctx.strokeStyle=light?'#213148':'#ecf3ff';ctx.lineWidth=w*.006
   ctx.stroke(path)
   ctx.clip(path)
   ctx.resetTransform()
   ctx.clearRect(0,0,w,w)
   paint(index,u,idle);ctx.restore()
 },{
   hold(){
     hold.clearRect(0,0,w,w)
     hold.drawImage(canvas,0,0)
     cached=''
   },
   ready:pictured,prepare:fetchAhead,dispose(){}
 })
}

export function makeRenderer(canvas) {
 const mask=document.createElement('canvas')
 mask.width=mask.height=canvas.width
 const drawMask=makePlates(mask)
 const gl=canvas.getContext('webgl2',{alpha:true,preserveDrawingBuffer:true,premultipliedAlpha:true,antialias:false,depth:false})
 if(!gl)return flatPlayer(canvas,mask,drawMask)

 // Compile only the active material. A previous exposure is sampled from
 // a texture so shader size never depends on the size of the catalogue.
 const shared=`#version 300 es
 precision highp float;
 precision highp sampler2D;
 uniform sampler2D liveMap,prevMap;
 uniform int scene;
 // The pose of the logo, and the living clock that goes on while the pose rests.
 uniform float phase,now;
 out vec4 result;
 uniform float res;
 uniform int before;
 uniform bool light;
 const vec3 frost=vec3(.54,.85,1.);
 const vec3 flame=vec3(1.,.47,.075);
 float sat(float v){return clamp(v,0.,1.);}
 float sq(float v){return v*v;}
 // The living clock, started over (at the first value) while what it moves is out of sight.
 float lap(float from,float span){return mod(now-from,span)+from;}
 // For light that must not leave the logo: it runs with the pose, then swings to and fro.
 float swing(float reach){return phase+reach*sin((now-phase)/reach);}
 float hash(vec2 p){
   vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
   p3+=dot(p3,p3.yzx+33.33);
   return fract((p3.x+p3.y)*p3.z);
 }
 float noise(vec2 p){
   vec2 g=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hash(g),hash(g+vec2(1,0)),f.x),
     mix(hash(g+vec2(0,1)),hash(g+vec2(1)),f.x),f.y);
 }
 // Screen derivatives of the multi-scale coverage field give rounded metal and shell edges.
 vec2 slope(sampler2D tex,vec2 p,float lod){
   vec2 d=vec2(.77*exp2(lod)/res,0.);
   return vec2(textureLod(tex,p-d,lod).a-textureLod(tex,p+d,lod).a,
               textureLod(tex,p-d.yx,lod).a-textureLod(tex,p+d.yx,lod).a);
 }
 float streak(float x,float k){return 1./(1.+sq(x*k));}
 float prism(vec2 p){
   vec2 g=vec2(p.x*.8+.39*p.y,p.y);
   vec2 f=fract(g);
   return hash(floor(g)+vec2(0.,step(f.x,f.y)*12.1));
 }
 vec4 energy(vec4 base,vec3 color,float strength){
   strength=sat(strength);
   return vec4(base.rgb+color*strength,base.a+(1.-base.a)*strength);
 }
`
 const classics=shared+` vec3 surface(sampler2D tex,vec2 st,vec2 p,vec3 rgb,int m,float t){
   vec2 g=slope(tex,st,1.65)*1.12+slope(tex,st,3.3)*.53+slope(tex,st,4.45)*.32;
   vec2 center=(p-vec2(60.,60.))/vec2(23.,21.);
   float head=1.-smoothstep(.83,1.17,length(center));
   vec3 n=normalize(vec3(g+head*.42*center,1.));
   vec3 l=normalize(vec3(-.57+.45*sin(now*6.),-.84,.72));
   float illum=dot(n,l)*.5+.5;
   float edge=sat(length(g));
   float grit=hash(floor(p*5.));
   float line=p.x+.5*p.y;
   float flash=streak(line-(-27.+240.*lap(-.3,1.9)),.15);
   float spec=pow(max(0.,dot(n,normalize(l+vec3(0.,0.,1.)))),18.);
   float albedo=max(rgb.r,max(rgb.g,rgb.b));
   if(m==1){
     if(rgb.r>rgb.b+.2)return rgb*(.93+.27*illum)+spec*.63;
     if(p.y>122.)return rgb*(.88+.16*illum);
     // Tar is heavy: it is poured over the head, runs down in tongues and never flows back up.
     float front=mix(-26.,132.,smoothstep(.1,.5,t)),drained=9.*smoothstep(.69,1.,t)-6.;
     float flow=noise(vec2(p.x*.13,p.y*.068-1.25*now));
     // Runs of different width and length, each with a round, heavy end.
     float lane=p.x/7.5+.5*sin(p.x*.13),run=floor(lane),off=2.*fract(lane)-1.;
     float tongues=6.*noise(vec2(p.x*.09,7.))+(7.+19.*hash(vec2(run,3.)))*sqrt(max(0.,1.-off*off));
     float level=min(front-p.y+tongues,p.y-drained+flow*8.);
     float wet=max(smoothstep(-.5,.5,level),smoothstep(-1.,1.,p.y-96.+5.*noise(vec2(p.x*.17,5.))));
     float ripple=noise(vec2(p.x*.128,p.y*.43-2.5*now));
     float ridges=.39*n.x+n.y+.14*flow+.075*ripple+.09*sin(.38*p.x+4.*flow);
     float stripe=streak(ridges+.32+.08*sin(6.*now+.12*p.x),39.);
     float contact=streak(level-.93,1.75)*(1.-smoothstep(86.,96.,p.y));
     float varnish=.63*stripe+.32*streak(ridges-.61,43.)+.34*contact+.24*streak(ridges+.1,29.)*smoothstep(.42,.67,flow);
     vec3 black=vec3(.009,.015,.02)+vec3(.68,.83,.91)*(varnish+.055*edge*illum+.015*flow);
     vec3 dry=vec3(.22,.30,.36)*(.7+.23*illum+.06*grit);
     vec3 tar=mix(dry,black,wet);
     return mix(tar,rgb*.65,smoothstep(114.,120.,p.y));
   }
   if(m==2){
     if(rgb.b>rgb.r+.25)return rgb*1.25+vec3(.3,.75,.85)*spec;
     // Anodised plates, worn edges and moving scan reflections.
     float dust=noise(p*1.4)+.42*grit;
     float scratch=step(1.19,dust)*step(.45,edge);
     float machining=noise(p*vec2(.16,4.));
     float specBand=streak(.5*n.y+.017*line-1.9*lap(-1.1,3.4)-.44,16.);
     vec3 coat=rgb*(.62+.5*illum+.07*machining-.08*grit);
     coat.g*=.74+.21*illum;
     coat=mix(coat,vec3(.18,.22,.27)+.6*illum,.82*scratch);
     return coat+vec3(.93,.97,1.)*(specBand*.33+spec*.46*edge+.13*flash);
   }
   if(m==3){
     if(abs(rgb.r-rgb.b)>.28)return rgb*1.14+vec3(.26)*spec+.1;
     vec3 side=mix(vec3(.03,.54,1.),vec3(1.,.38,.09),smoothstep(36.,84.,p.x));
     float sideLight=abs(n.x)*.52+.43*smoothstep(20.,57.,abs(p.x-60.));
     float softBox=smoothstep(.2,.34,-n.y+.14*sin(6.*now)+center.y*.005);
     vec3 shell=mix(vec3(.39,.49,.62),vec3(.96,.985,1.),smoothstep(.27,.87,illum));
     shell*=.94-.11*smoothstep(0.,.7,n.y);
     return (mix(shell,side,sideLight*.77)+.16*spec+.14*softBox+.09*flash)*albedo;
   }
   if(m==4){
     // A moving horizon in hammered gold, with dark pitting in the recesses.
     float rough=noise(p*.91)*.5+.28*noise(p*2.8)+.22*grit;
     float marbling=noise(p*.3)*.17+rough*.35;
     float h=.6*n.x+.83*n.y+.0075*line-.92*swing(.42)+marbling-.68;
     float refl=.36+.21*sin(h*10.)+.43*streak(h+.21,16.)+.51*streak(h-.44,10.)+.13*illum;
     float shade=refl+.31*edge+.34*(rough-.5)+.26*flash+.16*spec;
     vec3 au=mix(vec3(.34,.13,.025),vec3(.99,.69,.23),smoothstep(.03,.65,shade));
     au=mix(au,vec3(1.,.975,.75),smoothstep(.64,1.07,shade));
     return au*(.86+.19*rough)+.33*step(.85,rgb.g)*spec;
   }
   // Watercolour on white paper: pigment settles along the edge of every wash, and
   // clean water dropped into it pushes out pale blooms with a dark tide line.
   float white=step(.77,rgb.r),low=step(118.,p.y);
   float pool=.62*noise(p*.047+vec2(.35*now,2.))+.38*noise(p*.12+9.);
   float bloom=.8*noise(p*.071+vec2(4.,-.3*now))+.2*noise(p*.31);
   float tide=streak(bloom-.55,30.),clear=smoothstep(.55,.72,bloom);
   // Eight taps round the point: one blurred tap would show its texels as a dashed rim.
   float inside=0.;
   for(int i=0;i<8;i++)inside+=textureLod(tex,st+vec2(cos(float(i)*.7854),sin(float(i)*.7854))*.0085,1.+log2(res/600.)).a;
   float shore=1.-smoothstep(.45,1.,inside*.125);
   float load=mix(rgb.r<.3?.74:.44,.1,white);
   load+=mix(.66,.3,white)*(pool-.5)+mix(.36,.2,white)*shore+.16*tide*(1.-white)-.2*clear-.3*(illum-.62);
   load=mix(load,.1+.34*smoothstep(130.,150.,p.y)*(1.-smoothstep(151.,154.,p.y))+.2*(pool-.5)+.1*shore,white*low);
   if(light)load=mix(mix(load*.76+.36+.26*shore,load*.85+.03+.5*shore,white),1.12,white*low);
   vec3 dye=mix(vec3(.965,.99,1.),vec3(.62,.86,.985),smoothstep(.06,.34,load));
   dye=mix(dye,vec3(.2,.6,.94),smoothstep(.3,.62,load));
   dye=mix(dye,vec3(.055,.31,.76),smoothstep(.6,.88,load));
   dye=mix(dye,vec3(.045,.125,.33),smoothstep(.88,1.15,load));
   // A second pigment, violet, separates out where the wash is deepest. Low sun warms the paper.
   dye=mix(dye,vec3(.45,.47,.88),.34*smoothstep(.5,.78,noise(p*.036+17.))*smoothstep(.35,.7,load)*(1.-white));
   return mix(dye,vec3(1.,.93,.79),.5*(1.-smoothstep(.02,.3,load))*smoothstep(.45,.75,noise(p*.03+vec2(31.,0.)))*(1.-low));
 }
 // Remap pale paper to ink on day palettes and retain vivid screen-print inks.
 vec3 paper(vec3 rgb) {
   if(!light)return rgb;
   float hi=max(rgb.r,max(rgb.g,rgb.b)),lo=min(rgb.r,min(rgb.g,rgb.b));
   float satColor=smoothstep(.14,.42,hi-lo);
   float luma=dot(rgb,vec3(.26,.58,.16));
   vec3 wash=vec3(.092,.144,.208)+max(vec3(0.),rgb-lo)*.47;
   vec3 pigment=max(vec3(.02),rgb-.52*lo)*(1.-.28*smoothstep(.49,.95,luma));
   return mix(wash,pigment,satColor);
 }
 vec4 layer(sampler2D tex,vec2 st,int m,float t){
   if(any(lessThan(st,vec2(0.)))||any(greaterThan(st,vec2(1.))))return vec4(0.);
   vec4 a=textureLod(tex,st,0.);
   if(m<0)return a;
   if(m==0||m==6)return light?vec4(vec3(.092,.144,.208)*a.a,a.a):a;
   vec2 p=st*192.-vec2(36.,11.);
   vec3 rgb=a.rgb/max(.001,a.a);
   vec3 f=vec3(0.);
   if(a.a>.002)f=surface(tex,st,p,rgb,m,t)*a.a;
   if(light&&a.a>.002&&(m!=1||p.y>119.)){
     if(m==4)f*=vec3(.74,.54,.39);
     else if(m==2&&rgb.r>rgb.b+.34)f*=vec3(.92,.78,.53);
     else if(m!=5)f=mix(paper(rgb)*a.a,f,.085);
   }
   vec4 b=textureLod(tex,st,4.5),d=textureLod(tex,st,5.95);
   vec3 halo=vec3(0.);
   if(m==1){
     // Cool negative space around the inky black silhouette. Keep the title strands separate.
     vec2 q=p-vec2(60.,60.);
     float cloud=noise(.032*p+vec2(now*.27,0.));
     float bank=noise(vec2(p.x*.117,p.y*.37-.47*now));
     float rad=length(q*vec2(.91,1.))-3.*cloud-1.4*bank;
     float fog=1.-smoothstep(48.,61.,rad);
     fog*=1.-smoothstep(108.,119.,p.y+2.*bank);
     fog*=smoothstep(-6.,13.,p.y);
     float sky=.51+.35*cloud+.055*bank+.02*hash(floor(p*5.));
     vec3 pale=vec3(.81,.9,.95)*sky;
     // A streaked horizon behind the spreading surface.
     float sea=106.-3.*sin(3.141593*smoothstep(.06,.82,t));
     float band=smoothstep(sea-3.,sea+1.,p.y);
     pale=mix(pale,vec3(.12,.19,.215)+vec3(.56)*noise(vec2(p.x*.05,p.y*1.63-now*5.)),band);
     fog=max(fog,band*(1.-smoothstep(45.,68.,abs(q.x)))*(1.-smoothstep(112.,121.,p.y+bank*4.))*.77);
     vec3 scan=flame*max(0.,d.r-d.b)*.68;
     return vec4(f+((1.-a.a)*fog)*pale+scan,a.a+(1.-a.a)*fog);
   }

   if(m==2)halo=vec3(.01,.85,1.)*(max(0.,b.b-b.r)+max(0.,d.b-d.r))*.8;
   if(m==3){
     halo=mix(vec3(.04,.45,1.),flame,smoothstep(55.,65.,p.x))*(abs(b.b-b.r)*.97+abs(d.b-d.r)*.91);
     bool left=p.x<60.;
     float aa=1.-pow(max(0.,1.-t*4.4),3.);
     float bb=smoothstep(.7,1.,t);
     vec2 q=(p-(left?vec2(7.,63.):vec2(113.,43.)))/vec2(12.*(.25+.75*aa-.53*bb),42.*(.64+.36*aa-.35*bb));
     float rad=length(q),ang=atan(q.y,q.x);
     float spiral=fract(rad*2.+now*3.+ang*.31831);
     float swirl=smoothstep(.7,.1+1.,spiral)*.28;
     vec3 hue=left?vec3(.035,.55,1.):vec3(1.,.39,.07);
     halo+=hue*(1.-smoothstep(.74,1.,rad))*(swirl+.14)*rad;
   }
   if(m==4)halo=vec3(1.,.5,.05)*(.21*b.a+.24*d.a)*(.75+.3*sin(p.x*.07+11.*now));
   if(m==5)halo=vec3(.3,.66,.98)*(.09*b.a+.13*d.a)*(.3+1.2*noise(p*.045));
   if(m==5){
     // One loaded brush drawn under the lettering: soaked in the middle, running dry at both ends.
     float span=(p.x-57.)/88.,wet=1.-pow(max(0.,1.-t*2.1),3.);
     float path=141.+3.*sin(p.x*.052+.6)-15.*smoothstep(78.,158.,p.x);
     float broad=noise(p*vec2(.041,.07)+vec2(3.,.4*now)),fine=noise(p*.19+5.);
     float hairs=noise(vec2(p.x*.045,(p.y-path)*.95)+11.);
     float depth=16.*(1.-.55*span*span)-abs(p.y-path)+16.*(broad-.5)+5.*(fine-.5);
     depth-=34.*hairs*smoothstep(.5,1.05,abs(span))+9.*smoothstep(.72,1.08,abs(span));
     float soak=smoothstep(0.,1.5,depth)*smoothstep(0.,9.,mix(-46.,166.,wet)-p.x+12.*(hairs-.5));
     float dried=streak(depth-1.6,.85)+.5*streak(broad-.52,40.);
     float body=soak*(.13+.3*broad*broad+.1*fine+.2*dried);
     vec3 water=mix(vec3(.44,.8,1.),vec3(.16,.5,.95),sat(broad*1.3-.25+.35*dried));
     if(light){water=mix(vec3(.4,.72,.95),vec3(.18,.47,.86),sat(broad*1.2-.3+.35*dried));body*=1.25;}
     return vec4(f+(halo*(light?.2:1.)*(1.-body)+water*body)*(1.-a.a),
       a.a+(1.-a.a)*sat(body+max(halo.x,max(halo.y,halo.z))*(light?.2:1.)*(1.-body)));
   }
   if(light)halo*=.23;
   float alpha=max(halo.x,max(halo.y,halo.z));
   return vec4(f+halo*(1.-a.a),a.a+(1.-a.a)*alpha);
 }
 void main(){
   vec2 uv=gl_FragCoord.xy/res;uv.y=1.-uv.y;
   vec2 p=uv*192.-vec2(36.,11.);
   vec2 v=p-vec2(60.,60.);
   float r=length(v),theta=atan(v.y,v.x);
   float t=phase;
   float k=sat(t/(scene==6?.4:.3));
   float pulse=4.*k*(1.-k);
   vec4 col;
   if(scene==0||k>=1.)col=layer(liveMap,uv,scene,t);
   else{
     float dist=0.,power=0.;
     vec3 glow=frost;
     vec2 from=uv,to=uv;
     if(scene==1){
       float yarn=noise(vec2(floor(p.x*.5),.5));
       dist=p.y+21.+yarn*29.-244.*k;
       float drop=step(.61,yarn)*step(0.,dist)*exp(-abs(dist)*.087);
       power=streak(dist,.58)*.46+drop;
       from.y-=max(0.,7.-abs(dist))*.002*pulse;
     }else if(scene==2){
       float strip=hash(vec2(floor(p.y*.58),floor(t*47.)));
       dist=p.y+36.+strip*15.-234.*k;
       float shift=(strip-.5)*.26*pulse*streak(dist,.04);
       from.x+=shift;to.x-=shift;
       glow=mix(vec3(0.,.99,1.),vec3(1.,.93,.005),step(.64,strip));
       power=streak(dist,1.05)*.8+streak(dist,.14)*.3*step(.54,strip);
     }else if(scene==3){
       vec2 axis=vec2(v.x,v.y-.13*v.x);
       dist=abs(axis.x)+.13*abs(axis.y)-123.*k;
       float lens=streak(dist,.158)*pulse;
       to.x+=sign(v.x)*lens*.075;
       from.x-=sign(v.x)*lens*.13;
       glow=v.x<0.?vec3(.035,.54,1.):vec3(1.,.38,.055);
       power=streak(dist,.68)*1.12+streak(dist,.17)*.32;
     }else if(scene==4){
       float cracks=noise(p*.195)*5.+noise(p*.036)*16.;
       dist=r+cracks-178.*k;
       float fracture=abs(fract(6.37*theta+.52*noise(p*.18))-.5);
       power=streak(dist,.63)+streak(dist,.11)*.43+step(fracture,.09)*streak(dist,.037);
       glow=mix(flame,vec3(1.,.92,.55),streak(dist,.42));
       from+=normalize(v+.001)*pulse*streak(dist,.043)*.052;
     }else if(scene==5){
       // A wide flat brush: long dry bristles in front, water still standing behind it.
       float along=p.y-.5*p.x;
       dist=p.x+p.y*.5+62.+noise(vec2(along*.52,1.))*15.+noise(vec2(along*.085,4.))*24.+noise(p*.24)*7.-372.*k;
       from.y+=pulse*.05*streak(dist,.06);
       power=streak(dist,.62)*.5+smoothstep(-74.,-3.,dist)*(1.-smoothstep(-3.,1.,dist))*(.2+.62*noise(p*.066));
       glow=vec3(.2,.6,.98);
     }else{
       dist=r+prism(p*.09)*24.-182.*k;
       from-=normalize(v+.001)*pulse*.109*streak(dist,.046);
       power=streak(dist,.53)*.9+streak(dist,.083)*.33;
     }
     vec4 old=textureLod(prevMap,from,0.);
     vec4 next=layer(liveMap,to,scene,t);
     col=mix(next,old,smoothstep(-2.,2.,dist));
     float envelope=1.-smoothstep(77.,97.,length((p-vec2(60.,78.))*vec2(1.,.94)));
     col=energy(col,glow,power*pulse*(.54*envelope+.76*max(old.a,next.a)));
     if(scene==2){
       float beam=streak(p.y+44.-234.*k,.94);
       col=energy(col,vec3(.18,.94,1.),pulse*envelope*beam*.95);
     }
     if(scene==4||scene==6){
       float flare=abs(r-136.*k);
       float spark=streak(flare,.86)*(scene==4?.49:.72);
       col=energy(col,glow,pulse*spark*envelope);
     }
   }
   if(scene==4||scene==5){
     // Tiny pieces of the material are shed outwards along the transition front.
     vec2 cell=floor(vec2(theta*19.,r*.115-now*6.));
     float seed=hash(cell);
     vec2 shard=fract(vec2(theta*19.,r*.115-now*6.))-.5;
     float depth=length(shard*vec2(1.,.72));
     float wake=smoothstep(.75,.96,seed)*(1.-smoothstep(.026,.14,depth))*smoothstep(29.,56.,r)*(1.-smoothstep(63.,82.,r))*smoothstep(-10.,0.,p.y);
     col=energy(col,scene==4?vec3(1.,.75,.22):frost,wake*sin(3.141593*t));
   }
   if(scene==5){
     // Airflow under the wingtips.
     float dist=p.y-103.+.14*v.x+4.*sin(.055*v.x+now*6.);
     float wind=streak(dist,1.75)*streak(p.x+62.-245.*lap(-1.,3.),.032);
     col=energy(col,frost,wind*smoothstep(.2,.4,t)*(1.-smoothstep(68.,94.,abs(v.x))));
   }
   // Premultiplied transparent output.
   result=vec4(min(vec3(col.a),max(col.rgb,vec3(0.))),sat(col.a));
 }`
 function source(key,i) {
   // One program per logo: with the scene known in advance the compiler drops the
   // others, and the first logo is ready in a fraction of the time.
   if(!editions[key]) return classics.replace('uniform int scene;',`const int scene=${i};`)
   return shared+`
    vec4 layer(sampler2D tex,vec2 st,int m,float t) {
      return textureLod(tex,st,0.);
    }
    ${editions[key].shader}
    void main() {
      vec2 uv=gl_FragCoord.xy/res;uv.y=1.-uv.y;
      vec2 p=uv*192.-vec2(36.,11.);
      float k=sat(phase/${overlap(i).toFixed(5)});
      vec4 col;
      if(k<=0.)col=textureLod(prevMap,uv,0.);
      else if(k>=1.)col=${key}Layer(liveMap,uv,phase);
      else col=${key}Cut(uv,phase,p,k);
      result=vec4(clamp(col.rgb,vec3(0.),vec3(max(0.,col.a))),sat(col.a));
    }`
 }
 const cache=new Map()
 const keyOf=i=>worlds[i].key
 // Asking for the result of a build that is still running stops the whole page until
 // it is done. With this extension the driver builds aside and says when it is ready.
 const quick=gl.getExtension('KHR_parallel_shader_compile')
 const building=new Map()
 function build(i) {
   const key=keyOf(i)
   if(building.has(key))return building.get(key)
   const prog=gl.createProgram(),shaders=[]
   function shader(type,src){
     const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh)
     gl.attachShader(prog,sh);shaders.push(sh)
   }
   shader(gl.VERTEX_SHADER,`#version 300 es
   void main(){
     vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
     gl_Position=vec4(2.*p-1.,0.,1.);
   }`)
   shader(gl.FRAGMENT_SHADER,source(key,i))
   gl.linkProgram(prog)
   const made={i,prog,shaders}
   building.set(key,made)
   return made
 }
 function pipeline(i) {
   const key=keyOf(i)
   if(cache.has(key))return cache.get(key)
   const {prog,shaders}=build(i)
   if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error([gl.getProgramInfoLog(prog),...shaders.map(sh=>gl.getShaderInfoLog(sh))].join('\n'))
   shaders.forEach(sh=>gl.deleteShader(sh))
   building.delete(key)
   gl.useProgram(prog)
   const uniform=name=>gl.getUniformLocation(prog,name)
   gl.uniform1f(uniform('res'),canvas.width)
   gl.uniform1i(uniform('liveMap'),0);gl.uniform1i(uniform('prevMap'),1);gl.uniform1i(uniform('heightMap'),2)
   const pipe={prog,scene:uniform('scene'),phase:uniform('phase'),now:uniform('now'),before:uniform('before'),day:uniform('light')}
   cache.set(key,pipe)
   return pipe
 }
 let asked=0
 // Builds what the tape needs next, one program at a time, so that the page and its
 // background keep the graphics process to themselves. Call it on every frame.
 function prepare(tape) {
   fetchAhead(tape)
   if(!quick||performance.now()-asked<50)return
   asked=performance.now()
   const [now]=building.values()
   if(now){
     if(gl.getProgramParameter(now.prog,quick.COMPLETION_STATUS_KHR))pipeline(now.i)
     return
   }
   const next=tape.find(i=>!cache.has(keyOf(i)))
   if(next!==undefined)build(next)
 }
 if(!quick)pipeline(0)
 const maps=[]
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
 function addMap(j,size=canvas.width){
   const map=gl.createTexture()
   maps.push(map)
   gl.activeTexture(gl.TEXTURE0+j);gl.bindTexture(gl.TEXTURE_2D,map)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
   for(let wrap of [gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_S])gl.texParameteri(gl.TEXTURE_2D,wrap,gl.CLAMP_TO_EDGE)
   gl.texStorage2D(gl.TEXTURE_2D,1+Math.floor(Math.log2(size)),gl.RGBA8,size,size)
   return map
 }
 addMap(0);addMap(1)
 // Editions with a `relief` drawing are lit as solid objects: their height goes into a third map.
 const reliefs=new Map()
 function raise(i,t,now){
   const edition=editions[keyOf(i)]
   if(!edition?.relief)return
   // Relief is smooth, half the size is enough; unless it holds single threads and hairs (`fine`).
   const size=edition.fine?canvas.width:canvas.width>>1
   if(!reliefs.has(size)){
     const sheet=document.createElement('canvas')
     sheet.width=sheet.height=size
     reliefs.set(size,{sheet,draw:makePlates(sheet,'relief'),map:addMap(2,size)})
   }
   const {sheet,draw,map}=reliefs.get(size)
   draw(i,t,false,false,now)
   gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,map)
   gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,sheet)
   gl.generateMipmap(gl.TEXTURE_2D)
 }
 function upload(index,which,t,now,exposure=null,light=false){
   if(!exposure)drawMask(which,t,false,false,now,false,light)
   gl.activeTexture(gl.TEXTURE0+index)
   gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,exposure||mask)
   gl.generateMipmap(gl.TEXTURE_2D)
 }

 function expose(i,u,light,idle) {
   const {prog,scene,phase,now,before,day}=pipeline(i)
   gl.useProgram(prog)
   upload(0,i,u,u+idle,null,light)
   raise(i,u,u+idle)
   gl.uniform1i(scene,i);gl.uniform1f(phase,u);gl.uniform1f(now,u+idle)
   gl.uniform1i(before,-1)
   gl.uniform1i(day,light?1:0)
   gl.drawArrays(gl.TRIANGLES,0,3)
 }
 const frozen=document.createElement('canvas')
 frozen.width=frozen.height=canvas.width
 const still=frozen.getContext('2d')
 let last=''
 // The browser prepares each new way of drawing (a gradient, a blend, a clip) when it first meets
 // it, and the picture stands still meanwhile. Drawn once beforehand, on top of each other and
 // unseen, all of them are prepared side by side. `moments`: [logo, pose, living clock].
 // The pictures of the logos are not there yet; an empty one of the same kind stands in for them.
 function rehearse(moments) {
   const empty=new OffscreenCanvas(2048,2048);empty.getContext('2d').clearRect(0,0,1,1)
   const blank=empty.transferToImageBitmap(),standIn=new Proxy({},{get:()=>blank})
   const sheet=onOneSheet(mask,blank,()=>moments.forEach(([i,t,now],n)=>drawMask(i,t,false,false,now,n>0,false,standIn)))
   // Looking at both of them is what makes the browser draw them.
   still.drawImage(sheet,0,0)
   upload(0,0,0,0,mask)
   still.drawImage(canvas,0,0)
   blank.close()
 }
 // The picture that has just been drawn becomes the outgoing one as it is, half formed or not:
 // for a visitor who asks for another logo in the middle. Then draw with -1 for `previous`.
 function hold() {
   still.clearRect(0,0,canvas.width,canvas.height)
   still.drawImage(canvas,0,0)
   upload(1,0,1,1,frozen)
   last='held'
 }
 // `idle` is how long this logo has been living at rest, `spent` how long the outgoing one had.
 function draw(i,u,previous=0,light=false,idle=0,spent=0) {
   if(i>0 && u<overlap(i)){
     const key=[previous,light,spent].join()
     if(last!==key && previous>=0){
       expose(previous,1,light,spent)
       still.clearRect(0,0,canvas.width,canvas.height)
       still.drawImage(canvas,0,0)
       upload(1,previous,1,1,frozen)
       last=key
     }
   }
   expose(i,u,light,idle)
 }
 // Whether drawing this one would go through without waiting for a build.
 return Object.assign(draw,{hold,rehearse,prepare,ready:i=>pictured(i)&&(!quick||cache.has(keyOf(i))),dispose(){
   maps.forEach(texture=>gl.deleteTexture(texture))
   gl.useProgram(null)
   for(const all of [cache,building]){
     all.forEach(({prog})=>gl.deleteProgram(prog))
     all.clear()
   }
 }})
}
