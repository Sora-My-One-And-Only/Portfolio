// The growth is lit as an object. The relief drawing carries height in red, fungus in
// green and polish in blue; one lamp from the upper left does the rest.
export const shader=`
uniform sampler2D heightMap;
const float TALL=118.;
// Levels are counted from a map 960 wide, so that every size of the logo gets the same relief.
float mip(float lod){return max(0.,lod+log2(float(textureSize(heightMap,0).x)/960.));}
float raise(vec2 uv,float level){
 // Four taps between texels, so that a coarse level reads as a smooth surface.
 float lod=mip(level);
 vec2 d=vec2(.5,-.5)*exp2(lod)/float(textureSize(heightMap,0).x);
 return .25*(textureLod(heightMap,uv+d.xx,lod).r+textureLod(heightMap,uv+d.xy,lod).r
   +textureLod(heightMap,uv+d.yx,lod).r+textureLod(heightMap,uv+d.yy,lod).r);
}
vec2 incline(vec2 uv,float lod){
 float e=exp2(mip(lod))/float(textureSize(heightMap,0).x);
 vec2 d=vec2(e,0.);
 return vec2(raise(uv-d,lod)-raise(uv+d,lod),raise(uv-d.yx,lod)-raise(uv+d.yx,lod))*TALL/(e*1280.);
}
// Tangled hairs: three combed directions, whichever lies on top.
float hairs(vec2 p){
 float x=noise(vec2(p.x*.16+p.y*.05,p.y*.95-p.x*.3));
 float y=noise(vec2(p.x*.86+p.y*.5,p.y*.15-p.x*.08)+37.);
 float z=noise(vec2(p.x*.62-p.y*.72,p.x*.12+p.y*.11)+71.);
 return max(1.-abs(2.*x-1.),max(1.-abs(2.*y-1.),1.-abs(2.*z-1.)));
}
vec4 lastLayer(sampler2D tex,vec2 uv,float t){
 vec2 p=uv*640.;
 vec4 body=textureLod(heightMap,uv,0.);
 float cap=sat(body.g/max(.02,body.a)),polish=sat(body.b/max(.02,body.a));
 // Hyphae and spores are the only things without a height.
 float loose=1.-smoothstep(0.,.3,body.a);
 float word=step(406.,p.y)*(1.-loose),cloth=(1.-cap)*(1.-polish)*(1.-word);
 vec4 a=textureLod(tex,uv,0.);
 // The nap frays the outline of the felt, and nothing thinner than that.
 float hem=cloth*smoothstep(.12,.4,textureLod(heightMap,uv,mip(3.2)).a);
 vec4 frayed=textureLod(tex,uv+hem*(vec2(noise(p*.8),noise(p*.8+19.))-.5)*3.6/640.,0.);
 a=a.a>.6?a*frayed.a/a.a:frayed;
 vec3 glow=textureLod(tex,uv,4.6).rgb;
 float around=max(glow.r-glow.g,0.)*.3;
 if(a.a<.004)return energy(vec4(0.),vec3(.97,.42,.13),around);
 vec3 al=a.rgb/a.a;
 float dust=hash(floor(p*2.));
 float nap=noise(p*.36)*.44+.27*noise(p*.17)+.29*dust;
 float grain=noise(p*.81);
 float mould=noise(p*.061+.32*nap);
 float fibre=hairs(p);
 float dry=.31*grain+.28*dust+.27*nap+.14*mould+.07*noise(p*.061);
 float chip=smoothstep(.74,.83,dry)*word;
 // Fine tooth of each material on top of the modelled form.
 float tooth=mix(mix(fibre*1.1+noise(p*.13)*1.6,grain*.4+.6*noise(p*vec2(.33,.41)),cap),.12*grain,polish)*(1.-word)+word*(.22*nap-1.1*chip);
 vec2 g=incline(uv,.9)*(.6-.34*cloth)+incline(uv,2.5)*.42;
 // Stuffed cloth is round right across, a cap is thin and crisp.
 g+=incline(uv,4.2)*.95*cloth;
 g+=clamp(vec2(-dFdx(tooth),dFdy(tooth))*res/640.,-1.,1.)*.62;
 g*=min(1.,2.3/max(.001,length(g)));
 vec3 n=normalize(vec3(g,1.));
 vec3 l=normalize(vec3(-.62+.42*sin(now*5.4-.8),-.8,.86));
 float high=raise(uv,.6)*TALL;
 // The lip of one shelf darkens the shelf below it.
 vec2 way=normalize(l.xy);
 float slant=l.z/length(l.xy),block=0.;
 for(int i=1;i<=13;i++){
   float f=float(i),reach=1.4+f*f*.36+f*1.1;
   float over=textureLod(heightMap,uv+way*reach/640.,mip(.8+.2*f)).r*TALL-high-reach*slant;
   block=max(block,over/(1.6+reach*.21));
 }
 float lit=1.-mix(.7,.92,cap)*sat(block);
 float hollow=max(raise(uv,3.4)*TALL-high,0.)*.07+max(raise(uv,4.5)*TALL-high,0.)*.05;
 float open=1./(1.+hollow*mix(1.3,2.3,cap));
 float facing=dot(n,l);
 float wrap=mix(.24,.34,cap);
 float key=sat((facing+wrap)/(1.+wrap))*lit;
 float sky=.5-.5*n.y;
 float side=sat(dot(n,normalize(vec3(.86,.34,.34))));
 vec3 half_=normalize(l+vec3(0.,0.,1.));
 float glint=max(0.,dot(n,half_));
 vec3 base=pow(al,vec3(2.1));
 float stain=smoothstep(.36,.72,noise(p*.021+3.1)*.65+.35*noise(p*.07));
 base*=mix(mix(.34+.3*fibre+.22*mould,.62+.24*grain+.16*mould,cap),1.,max(polish,word));
 base*=1.-cloth*.42*stain*vec3(.7,.85,1.);
 base*=mix(1.,.45+.62*high/TALL,cap);
 // The lettering is chalky: rubbed bare on top, grimy towards the foot.
 base*=mix(1.,.74+.2*nap+.16*smoothstep(560.,420.,p.y),word);
 vec3 lamp=vec3(1.,.93,.8),air=vec3(.55,.68,.72);
 vec3 c=base*(lamp*key*2.7*mix(1.,open,.5)+air*(.12+.26*sky)*open+vec3(.4,.55,.46)*side*.5*open);
 // Light soaks through the thin rim and comes back orange.
 float thin=cap*smoothstep(.35,.8,length(g))*(.35+.65*lit);
 c+=base*vec3(1.15,.4,.1)*thin*.5+vec3(.5,.1,.012)*cap*(1.-lit)*.16*open;
 // Damp skin on the caps, a nap that catches light on the cloth, hard shine on the buttons.
 c+=lamp*cap*(.2*pow(glint,24.)+.07*pow(glint,7.))*lit*(.45+.8*grain);
 c+=vec3(.62,.66,.5)*(1.-cap)*(1.-polish)*(1.-word)*pow(1.-n.z,2.)*(.12+.5*key)*(.5+fibre)*.55;
 c+=lamp*polish*(1.-cap)*(.9*pow(glint,70.)+.16*pow(glint,9.))*lit;
 if(word>.5){
   vec3 face=mix(base,base*vec3(.2,.19,.165),chip);
   c=face*(lamp*key*1.62+air*(.26+.3*sky)*mix(open,1.,.5)+.2*side)+lamp*.1*pow(glint,26.)*lit*(1.-chip);
 }
 c=c*(1.+c*.16)/(1.+c*.62);
 c=pow(max(c,vec3(0.)),vec3(.476));
 // A pale colony dries from within the felt and leaves black spores.
 float decay=smoothstep(.84,.997,t);
 float colony=nap*.49+grain*.24+.27*noise(p*.05-vec2(3.9*t,t));
 float seed=smoothstep(.75-decay*.33,.83-decay*.31,colony-.57*(1.-decay));
 if(word<.5)c=mix(c,c*vec3(.27,.21,.19),seed*.86);
 float bare=smoothstep(.75,.89,colony+.23*decay-.43*(1.-decay))*(1.-word);
 float gone=smoothstep(.86,.98,dry+.34*decay)*word;
 a.a*=(1.-bare*.94)*(1.-gone);
 if(light)c=word>.5?mix(vec3(.08,.096,.061),c*.42,.5):c*mix(vec3(.74,.77,.7),vec3(.96,.9,.82),cap)*(1.-.62*loose);
 return energy(vec4(a.a*c,a.a),vec3(.97,.42,.13),around*(1.-a.a));
}
vec4 lastCut(vec2 uv,float t,vec2 p,float k){
 // The old print first loses its dye, then disintegrates in separated
 // dry colonies. The actual network of hyphae is drawn on the live layer.
 vec4 former=textureLod(prevMap,uv,0.);
 vec4 growth=lastLayer(liveMap,uv,t);
 float grain=hash(floor(uv*816.));
 float warp=noise(uv*32.)*.55+.45*noise(uv*8.);
 float mould=noise(uv*18.+warp*2.9)*.41+warp*.34+noise(uv*81.)*.17+grain*.08;
 float m=1.34*k-.25;
 float veil=smoothstep(.009,.47,k);
 float ghost=dot(former.rgb,vec3(.28,.63,.09));
 former.rgb=mix(former.rgb,vec3(.81,.75,.63)*ghost*.55,veil);
 former*=1.-smoothstep(mould-.22,mould+.078,m);
 float dry=streak(mould-m-.038,51.)*veil;
 former.rgb+=vec3(.51,.49,.36)*dry*former.a;
 if(t<.163){
   float l=dot(growth.rgb,vec3(.3,.5,.2));
   growth.rgb=vec3(1.,.961,.84)*l*(.8+.35*grain);
 }
 return growth+(1.-growth.a)*former;
}
`
