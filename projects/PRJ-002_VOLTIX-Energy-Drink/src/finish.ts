import * as THREE from 'three';

// Semua sudut cahaya diukur di ruang kamera. Softbox dipantulkan langsung oleh permukaan.
export const shared = {
  uFrame:{value:0}, uLight:{value:1}, uSweep:{value:0}, uFlash:{value:0}, uPrint:{value:null as THREE.Texture|null}, uWipe:{value:-660},
};
export const vertex = `
varying vec3 p,n,eye,sphere;
void main(){
  vec4 local=vec4(position,1.);
  vec3 dir=normal;
  sphere=position;
  #ifdef USE_INSTANCING
    local=instanceMatrix*local;
    mat3 basis=mat3(instanceMatrix);
    dir=basis*(dir/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2])));
  #endif
  p=local.xyz;
  vec4 view=modelViewMatrix*local;
  eye=-view.xyz;
  n=normalize(normalMatrix*dir);
  gl_Position=projectionMatrix*view;
}
`;
const studio = `
uniform float uFrame,uLight,uSweep,uFlash,uWipe;
void cutToBrand(){
  if(gl_FragCoord.x < uWipe + (gl_FragCoord.y - 960.)*.44523) discard;
}
uniform sampler2D uPrint;
varying vec3 p,n,eye,sphere;
const vec3 acid=vec3(.76,1.,.014);
const vec3 soft=vec3(.92,.966,1.);
float sat(float a){return clamp(a,0.,1.);}
float g(float x){return exp(-x*x);}
float noise21(vec2 v){
  vec3 k=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));
  k+=dot(k,k.yzx+33.33);
  return fract((k.x+k.y)*k.z);
}
vec2 label(vec3 at){return vec2(.5+atan(at.x,at.z)/6.283185,.5-at.y/5.3);}
vec3 cut(vec3 c){return min(c,vec3(.82))+.18*(1.-exp(-max(c-.82,vec3(0.))*5.56));}
float stripe(float a,float center,float width){
  float t=(a-center)/width;
  return exp(-t*t*t*t);
}
vec3 studioMap(vec3 R,float blur){
  float a=atan(R.x,R.z);
  float b=R.y;
  float s=uSweep;
  float key=-1.31+.55*s-.28*b;
  float bounce=1.46+.4*s+.26*b;
  vec3 light=soft*(.019+.065*sat(b+.5));
  light+=soft*(.77*stripe(a,key,.24+blur)+.38*g((a-key)/(.58+blur)))*g((b-.27)/.95);
  light+=soft*(.67*stripe(a,bounce,.13+blur)+.22*g((a-bounce)/.36))*g((b+.05)/.94);
  light+=soft*(.36*g((a-.24+s*.51)/.18)+.42*g((a+.8*s+.2)/.89))*stripe(b,.72,.25);
  light+=soft*(.68*stripe(b,.94,.05)+.29*stripe(b,-.65,.05))*g(a/1.95);
  light+=acid*(.8*stripe(a,-2.68+s*.32,.28+blur)+1.16*stripe(a,2.34+.2*s,.14+blur));
  light+=acid*(.29*g((a+2.48)/.62)+.23*g((a-2.51)/.53));
  light+=soft*(1.2*stripe(a,.24+.8*s+.36*b,.095+blur)*g((b-.55)/.35));
  return mix(light,acid*.48+soft*.17,smoothstep(2.82,3.14,abs(a)));
}
`;
const surface = `
uniform float kind;
void main(){
  cutToBrand();
  vec3 N=normalize(n), V=normalize(eye);
  float facing=sat(dot(N,V));
  vec3 R=reflect(-V,N);
  vec2 uv=label(p);
  float grain=noise21(floor(uv*vec2(5700.,5100.)))-.5;
  float fres=pow(1.-facing,3.1);
  float x=N.x+.22*N.y;
  float s=uSweep;
  float edge=smoothstep(.35,1.,1.-facing);
  float gleam=pow(sat(R.y*.63+R.z*.75-R.x*.18),28.);
  vec3 color;
  if(kind<.5){
    vec3 ink=texture2D(uPrint,uv).rgb;
    float paper=max(ink.r,ink.g);
    float key= .43 + .47*g((x+.25-.42*s)/.68)+.17*g((x-.48)/.36);
    float lift=.14+.88*smoothstep(-2.45,-1.25,p.y);
    float h=.45+.35*sin(p.y*.97+s)+.3;
    vec3 box=studioMap(R,.065);
    float sheen= .56*g((x+.54-.19*s)/.21)*(.68+.32*lift)
              +.37*g((x-.62-.17*s)/.13)*(.66+.34*h);
    vec3 base=ink*(key+.06)*(.76+.24*facing);
    color=base+((.27-.16*paper)*box+.14*sheen*soft)*(.55+.45*lift);
    color+=soft*.07*gleam;
    color+=acid*(fres*.72+edge*.23)*(.8+.5*uFlash);
    color+=vec3(.044)*grain*(.5+sheen);
    color*=1.-.35*smoothstep(2.05,2.45,abs(p.y));
    color+=acid*(.2+.48*uFlash)*g((x-.86+.22*s)/.084)*g((p.y-.65)/2.15)*(1.-.86*paper);
  }else{
    float radius=length(p.xz);
    float brush=noise21(vec2(floor(radius*1800.),floor(atan(p.x,p.z)*4.)))-.5;
    float lathe=noise21(vec2(floor(2350.*p.y),1.))-.5;
    vec3 metal=studioMap(R,.013);
    float spec=g((R.y-.35)/.41)*stripe(R.x,.11+.65*s,.085);
    float light=.052+.28*sat(N.y*.72+N.z*.46)+.08*facing;
    color=vec3(.89,.92,.9)*light+metal*.75+spec*.4;
    if(kind>1.5 && kind<3.5){
      vec2 q=kind>2.2 && kind<2.5?vec2(p.x,-p.y):p.xz;
      radius=length(q);
      float angle=atan(q.x,q.y);
      float reflectA=.5+.5*cos(2.*angle+1.4*s);
      float spin=pow(reflectA,5.);
      float rake=stripe(q.x+.43*q.y,s*.64,.135);
      float radial=smoothstep(.37,.71,radius);
      float ao=1.-.64*smoothstep(.59,.73,radius);
      float tabShadow=stripe(q.x,.022,.225)*stripe(q.y,-.132,.38);
      float slot=length((q-vec2(.02,-.293))/vec2(.12,.123));
      tabShadow*=.43+.57*smoothstep(.6,1.2,slot);
      float bevel=abs(dot(normalize(N),V));
      if(kind<2.5){
        color=(soft*(.36+.24*spin+.18*rake+.13*radial)+.24*metal+acid*.095*reflectA);
        color*=ao*(1.-.82*tabShadow);
        color+=soft*(.10*brush+.064*grain);
      }else{
        color=.15*soft+.55*metal+.21*soft*rake+.15*soft*bevel;
        color*=1.-.33*g((p.x+.12)/.08)*g((p.y-.15)/.4);
        color+=.085*grain+.029*brush;
      }
    } else {
      color+=(.062*lathe+.06*grain);
    }
    color+=acid*.3*fres;
    if(kind>3.5)color*=.24;
  }
  // Sapuan sempit pada tepi pembuka.
  vec3 dark=acid*(1.35*stripe(R.x+.26*R.y,.24+s*.82,.128)*(.06+.54*fres+.29*abs(N.y))
      + .65*edge+.27*fres)+studioMap(R,.01)*vec3(.18,.26,.094);
  dark*=.38+.65*g((p.y-2.+s*.4)/.68);
  if(kind>.5)dark+=color*vec3(.49,.52,.43)*(.48+.5*g((x-.72*s)/.32));
  color=mix(dark,color,uLight);
  color+=uFlash*(.22*acid*pow(1.-facing,1.9)+.065*soft*facing);
  gl_FragColor=vec4(cut(max(color,vec3(.001))),1.);
}`;

const water = `
uniform float freeDrop;
void main(){
  cutToBrand();
  vec3 N=normalize(n), V=normalize(eye);
  vec3 R=reflect(-V,N);
  float facing=sat(dot(N,V)), fres=pow(1.-facing,3.);
  float edge=g((facing-.34)/.12);
  vec3 ink=freeDrop>1.5 ? soft*.68 : texture2D(uPrint,label(p-N*.016)).rgb;
  vec3 film=studioMap(R,.009);
  float rim=pow(1.-facing,1.7);
  float sparkle=1.3*pow(sat(dot(R,normalize(vec3(-.79,.47,.5)))),29.);
  float spot=pow(sat(dot(R,normalize(vec3(.86,.32,-.25)))),33.);
  float refract=g((N.y+.64)/.23)*g((N.x-.18)/.64);
  vec3 drop=ink*.58*(.12+.88*uLight)+.035;
  drop+=film*(.2+.57*rim)+soft*(sparkle+.56*spot);
  drop+=refract*(soft*.49+acid*.08)+edge*soft*.08+acid*fres*.21;
  drop*=1.-.59*smoothstep(.68,.99,length(sphere.xy));
  drop*=.3+.7*uLight;
  drop+=acid*(1.-uLight)*.17*rim;
  if(freeDrop>.5 && freeDrop<1.5){
     vec3 back=mix(vec3(.105,.153,.067),vec3(.82,.98,.38),.28+.54*uFlash);
     drop=film*.51+soft*sparkle+acid*(refract*.74+.39*fres+.16*spot)
       +back*pow(facing,3.)+.19*soft*g((facing-.86)/.125);
  }
  gl_FragColor=vec4(cut(drop),1.);
}`;

export const material = (kind:number) => new THREE.ShaderMaterial({
  vertexShader:vertex,fragmentShader:studio+surface,uniforms:{...shared,kind:{value:kind}},toneMapped:false,
});
export const bead = (freeDrop=0) => new THREE.ShaderMaterial({
  vertexShader:vertex,fragmentShader:studio+water,uniforms:{...shared,freeDrop:{value:freeDrop}},toneMapped:false,
});
