import * as THREE from 'three';
import {bead,shared} from './finish';
import {rng} from './can';

export const stageUniforms = {
  ...shared, uCharge:{value:0}, uExplosion:{value:0}, uHero:{value:0}, uEnd:{value:0},
};

export const screenVertex=`
varying vec2 tex;
void main(){
  tex=uv;
  gl_Position=vec4(position.xy,1.,1.);
}
`;

const vapor=`
uniform float uFrame,uSweep,uLight,uFlash,uCharge,uExplosion,uHero,uEnd;
varying vec2 tex;
const vec3 lime=vec3(.75,1.,.025);
float hash(vec2 p){
  vec3 a=fract(p.xyx*vec3(.11369,.13787,.1347));
  a+=dot(a,a.yzx+19.19);
  return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}
float mist(vec2 p){
  float sum=0.;
  for(int i=0;i<5;i++){
    sum+=noise(p)*pow(.52,float(i));
    p=mat2(1.6,1.2,-1.2,1.6)*p+vec2(4.3,1.8);
  }
  return sum*.51;
}
float g(float a){return exp(-a*a);}
float halo(vec2 q,vec2 r){return exp(-dot(q/r,q/r));}
void main(){
  vec2 p=(tex-.5)*vec2(1.125,2.);
  float t=uFrame/30.;
  float len=length(p);
  float s=uSweep;
  float a=atan(p.y,p.x);
  vec2 dir=normalize(p+vec2(.0001));
  float travel=clamp((uFrame-229.)/65.,0.,1.);
  float phase=3.1*travel*(1.-smoothstep(267.,301.,uFrame));
  float vapor=mist(mat2(2.3,1.8,-1.1,3.4)*p-vec2(.11*t,.07*t)-dir*phase);
  float fog=pow(.43+vapor,2.);
  float ray=mist(vec2(2.7*p.x-1.75*p.y+.4*t,p.y*.35+.03*t));
  float veil=(.22+1.42*ray)*fog;
  float hero=uHero;
  float release=smoothstep(131.,179.,uFrame);
  float opening=1.-smoothstep(57.,60.,uFrame);
  float fill=.27+.53*release+.18*hero;
  float left=halo(p-vec2(-.33+.06*s,.14),vec2(.41,.62));
  float hot=halo(p-vec2(.34+.09*s,-.22),vec2(.35,.56));
  float strip=g((p.x-p.y*.58-.16+.075*s)/.46);
  // Lampu belakang membentuk siluet kaleng.
  vec3 c=vec3(.017,.024,.021)+vec3(.037,.051,.046)*fog;
  c+=vec3(.22,.243,.23)*left*fill*veil;
  c+=lime*(hot*.46+left*.086+strip*.13)*fill*veil;
  c+=vec3(.18,.23,.11)*halo(p+vec2(.08,.33),vec2(.52,.67))*fog*release;
  c+=lime*opening*halo(p-vec2(-.37,.22),vec2(.38,.55))*.18*fog;
  c+=lime*uCharge*halo(p,vec2(.39,.53))*.37*(1.-hero)*fog;
  float w=length(p*vec2(1.,1.27));
  float r=.12+.96*(1.-pow(1.-travel,3.4));
  float ridge=w-r+.034*(vapor-.5)+.012*sin(8.*a+phase);
  float lightning=noise(vec2(dir.x*12.-phase,dir.y*12.+phase));
  float wake=mist(dir*vec2(6.,7.)+len*.87-phase);
  float speed=pow(max(0.,wake+.18),4.)*(.5+.52*lightning);
  c+=lime*(.16+speed)*uExplosion*halo(p,vec2(.9,1.1))*veil;
  c+=lime*uExplosion*(.29*g(ridge/.047)+.45*g(ridge/.006))*fog;
  if(uFrame>222. && uFrame<286.){
    // Sumbu kilat mengikuti diagonal grafis pada kaleng. Pijar tetap di belakang produk.
    float peak=smoothstep(222.,233.,uFrame)*(1.-smoothstep(243.,286.,uFrame));
    for(int j=0;j<6;j++){
      float v=float(j);
      float rot=1.0472*v+.36+.21*travel+.11*sin(v*4.);
      vec2 axis=vec2(cos(rot),sin(rot));
      vec2 local=vec2(dot(axis,p),dot(vec2(-axis.y,axis.x),p));
      float u=local.x;
      float sharp=abs(fract(8.*u+.22*v-phase*.09)-.5);
      float dis=(mist(vec2(14.*u+v*3.,v+phase*1.6))-.5)*.27;
      float bolt=abs(local.y-dis-.12*sharp-.043*sin(16.*u+v+phase));
      float extent=smoothstep(.11,.28,u)*(1.-smoothstep(r-.04,r+.23,u));
      float intensity=extent*peak*(.59+.36*sin(v*47.+phase*7.));
      c+=intensity*(vec3(.98,1.,.61)*g(bolt/.0024)+lime*(.49*g(bolt/.009)+.32*g(bolt/.038)));
    }
  }
  c+=vec3(.94,1.,.68)*uFlash*(.64*halo(p,vec2(.52,.78))+.23*strip);
  if(hero>.0){
    float horizon=p.y+.708-.038*p.x;
    float d=abs(horizon);
    float grain=noise(vec2(p.x*450.,d*1420.));
    float rock=mist(vec2(17.*p.x,d*185.));
    float sheen=g((p.x-.27)/.51)*g((d-.091)/.109);
    vec3 ground=vec3(.02,.023,.022)+vec3(.086,.099,.09)*rock;
    ground+=(.7*rock+.4*grain)*sheen*vec3(.39,.51,.16);
    ground*=1.-.93*halo(p-vec2(-.034,-.804),vec2(.31,.061));
    ground+=.048*grain;
    c=mix(c,ground,hero*(1.-smoothstep(-.053,.029,horizon)));
    c+=hero*lime*.15*g(horizon/.049)*g((p.x-.32)/.27);
  }
  vec3 closeColor=vec3(.021,.028,.023)+.065*vec3(.76,1.,.68)*fog*g((p.x-.4*p.y)/.42)
     +lime*.077*veil*halo(p-vec2(.46,.54),vec2(.42,.65));
  c=mix(c,closeColor,uEnd);
  c*=.43+.6*g(len/.89);
  c+=.016*(hash(gl_FragCoord.xy)-.5);
  gl_FragColor=vec4(min(c,.83)+.16*(1.-exp(-max(c-.83,vec3(0.))*6.)),1.);
}`;

export function stage(){
  const background=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
    uniforms:stageUniforms,vertexShader:screenVertex,fragmentShader:vapor,depthWrite:false,depthTest:false,
  }));
  background.frustumCulled=false;background.renderOrder=-100;
  return background;
}

export function sparks(){
  const rand=rng(574643);
  const geometry=new THREE.BufferGeometry();
  const pts:number[]=[], params:number[]=[], hues:number[]=[];
  for(let i=0;i<1040;i++){
    const a=rand()*Math.PI*2;
    const radial=.2+rand()**.72;
    const ambient=i<320;
    const radius=ambient?radial*1.37:radial;
    const size=rand()**4;
    const depth=rand();
    const speed=rand();
    const id=rand();
    for(const [x,y] of [[-1,-1],[1,-1],[-1,1],[1,-1],[1,1],[-1,1]]){
      pts.push(x,y,ambient?1:0);
      params.push(radius,a,size,depth);
      hues.push(speed,id);
    }
  }
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
  geometry.setAttribute('param',new THREE.Float32BufferAttribute(params,4));
  geometry.setAttribute('hue',new THREE.Float32BufferAttribute(hues,2));
  const obj=new THREE.Mesh(geometry,new THREE.ShaderMaterial({uniforms:stageUniforms,
    transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:true,side:THREE.DoubleSide,
    vertexShader:`
    uniform float uFrame,uExplosion,uFlash;
    attribute vec4 param;
    attribute vec2 hue;
    varying vec2 xy;
    varying vec3 color;
    varying float softness;
    void main(){
      float f=uFrame;
      float d=param.w;
      float t=clamp((f-226.-hue.x*7.)/51.,0.,1.);
      float ambient=position.z;
      float progress=1.-pow(1.-t,2.);
      float angle=param.y+progress*.08;
      vec2 dir=vec2(cos(angle),sin(angle));
      vec2 q=.13*dir+dir*param.x*(1.14*progress);
      q.y-=.12*t*t;
      float w=.00065+.003*param.z;
      float l=w+pow(hue.x,4.)*(.017+.08*uFlash);
      float b=(.6*uExplosion+.64*uFlash)*(.18+.91*hue.y);
      softness=.05+.48*d;
      if(ambient>.5){
        dir=vec2(1,0);
        q=param.x*vec2(cos(param.y),sin(param.y));
        q+=vec2(.045*sin(f*.009+hue.x*7.),f*(.00012+.00045*hue.y));
        l=w=.00095+param.z*(.003+.018*d*d);
        softness=d;
        b=(.15+.52*(1.-d))*(.43+.4*sin(f*.027+hue.x*25.))*(1.-.67*step(390.,uFrame));
      }
      q+=dir*l*position.x+vec2(-dir.y,dir.x)*w*position.y;
      gl_Position=vec4(q.x*1.77778,q.y,.9998,1.);
      xy=position.xy;
      color=mix(vec3(.69,1.,.07),vec3(.94,1.,.84),hue.y*hue.y)*b;
    }`,
    fragmentShader:`varying vec2 xy;varying vec3 color;varying float softness;
    void main(){
      float r=length(xy);
      float a=1.-smoothstep(.54*(1.-softness),1.,r);
      gl_FragColor=vec4(color*a,1.);
    }`,
  }));
  obj.frustumCulled=false;return obj;
}

export function airborne(){
  const rand=rng(50432);
  const drops=new THREE.InstancedMesh(new THREE.SphereGeometry(1,16,12),bead(1),180);
  const data=Array.from({length:drops.count},()=>({
    a:rand()*Math.PI*2,r:.012+.079*rand()**4,speed:1.5+rand()*5.6,z:-.4-rand()*2.8,t:rand()*.17,
  }));
  const transform=new THREE.Object3D();
  drops.frustumCulled=false;
  const update=(f:number)=>{
    drops.visible=f>228&&f<300;
    if(!drops.visible)return;
    data.forEach(({a,r,speed,z,t},i)=>{
      const t0=Math.max(0,(f-229)/70-t);
      const pos=.65+speed*(1-Math.pow(1-t0,3));
      transform.position.set(pos*Math.cos(a),pos*Math.sin(a)-1.14*t0*t0,z);
      const size=r*Math.min(1,t0*18,Math.max(0,(300-f)/26));
      transform.scale.set(size*(1.6-.62*t0),size,size);
      transform.rotation.z=a;
      transform.updateMatrix();drops.setMatrixAt(i,transform.matrix);
    });
    drops.instanceMatrix.needsUpdate=true;
  };
  return {drops,update};
}
