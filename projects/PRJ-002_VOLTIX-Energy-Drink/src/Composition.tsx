import {useLayoutEffect, useMemo} from 'react';
import {useThree, type RootState} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {buildCan} from './can';
import {shared} from './finish';
import {airborne, screenVertex, sparks, stage, stageUniforms} from './stage';
import {move, ramp, wipe} from './camera';
import {HeroTitle, SignOff} from './Identity';

const grade=`
uniform sampler2D imageMap,depthMap;
uniform float focal,iris,frame;
varying vec2 tex;
const vec2 size=vec2(1080.,1920.);
float rand(vec2 p){
  vec3 m=fract(p.xyx*vec3(.1031,.1030,.0973));m+=dot(m,m.yzx+33.33);
  return fract((m.x+m.y)*m.z);
}
void main(){
  float z=texture2D(depthMap,tex).x;
  float dist=.1*65./(65.-z*64.9);
  vec3 color=texture2D(imageMap,tex).rgb;
  float radius=clamp(abs(dist-focal)*iris,0.,12.);
  if(radius>.65){
    float a=rand(gl_FragCoord.xy)*6.283;
    vec3 bokeh=color;
    float weight=1.;
    for(int i=0;i<22;i++){
      a+=2.39996;
      vec2 delta=sqrt((float(i)+.5)/22.)*vec2(cos(a),sin(a))*radius/size;
      vec3 c=texture2D(imageMap,tex+delta).rgb;
      float w=1.+dot(c,c)*1.35;
      weight+=w;bokeh+=c*w;
    }
    color=bokeh/weight;
  }
  float vignette=dot(tex-.5,tex-.5);
  color*=1.-vignette*.52;
  color+=(rand(gl_FragCoord.xy+mod(frame,11.)*1.19)-.5)*.018;
  gl_FragColor=vec4(color,1.);
}`;

function productSet(){
  const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(31,9/16,.1,65);
  const rig=new THREE.Group(), tilt=new THREE.Group();
  const can=buildCan();
  const water=airborne();
  scene.add(stage(),sparks(),rig,water.drops);
  rig.add(tilt);tilt.add(can);
  const buffer=new THREE.WebGLRenderTarget(1080,1920,{
    samples:2,depthTexture:new THREE.DepthTexture(1080,1920,THREE.UnsignedIntType),
  });
  const uniforms={
    imageMap:{value:buffer.texture},depthMap:{value:buffer.depthTexture},
    focal:{value:0},iris:{value:0},frame:{value:0},
  };
  return {scene,camera,rig,tilt,can,buffer,uniforms,water};
}

const CameraPass=({frame}:{frame:number})=>{
  const gl=useThree(state=>state.gl);
  const set=useMemo(productSet,[]);
  useLayoutEffect(()=>{
    const {camera,rig,tilt,can,scene,buffer,uniforms,water}=set;
    const shot=move(frame);
    camera.position.z=shot.d;
    rig.position.set(shot.x,shot.y,0);
    rig.rotation.z=shot.roll;
    tilt.rotation.x=shot.tilt;
    can.position.y=-shot.pivot;
    can.rotation.y=shot.yaw;
    can.visible=frame<397;
    shared.uWipe.value=wipe(frame);
    shared.uFrame.value=frame;
    shared.uLight.value=shot.light;
    shared.uSweep.value=shot.sweep;
    shared.uFlash.value=shot.flash;
    stageUniforms.uCharge.value=shot.charge;
    stageUniforms.uExplosion.value=shot.explosion;
    stageUniforms.uHero.value=ramp(frame,283,303);
    stageUniforms.uEnd.value=ramp(frame,383,395);
    water.update(frame);
    uniforms.focal.value=shot.focus;
    uniforms.iris.value=shot.dof;
    uniforms.frame.value=frame;
    const previous=gl.getRenderTarget();
    gl.setRenderTarget(buffer);
    gl.render(scene,camera);
    gl.setRenderTarget(previous);
  },[gl,set,frame]);
  return <mesh frustumCulled={false}>
    <planeGeometry args={[2,2]}/>
    <shaderMaterial vertexShader={screenVertex} fragmentShader={grade} uniforms={set.uniforms}
      depthTest={false} depthWrite={false} toneMapped={false}/>
  </mesh>;
};

const checkRenderer=({gl}:RootState)=>{
  const ctx=gl.getContext();
  const ext=ctx.getExtension('WEBGL_debug_renderer_info');
  console.info('VOLTIX renderer',ctx.getParameter(ext?.UNMASKED_RENDERER_WEBGL??ctx.RENDERER));
};

const Packshot=()=>{
  const f=useCurrentFrame();
  const {width,height}=useVideoConfig();
  return <ThreeCanvas width={width} height={height} dpr={1} gl={{alpha:false,antialias:false,powerPreference:'high-performance'}} onCreated={checkRenderer}>
    <CameraPass frame={f}/>
  </ThreeCanvas>;
};

const LightCut=()=>{
  const f=useCurrentFrame();
  const x=wipe(f+383);
  return <AbsoluteFill style={{overflow:'hidden'}}>
    <div style={{position:'absolute',top:0,bottom:0,width:460,left:x-250,transform:'skewX(-24deg)',
      background:'linear-gradient(90deg,transparent,#c6ff0022 28%,#efff91 39%,#c6ff00 40%,#bdff00 79%,#aaff0040 79%,transparent 92%)'}}/>
    <div style={{position:'absolute',inset:'0 auto 0 '+(x+147)+'px',width:24,transform:'skewX(-24deg)',background:'#c6ff00'}}/>
  </AbsoluteFill>;
};

const Lockup=()=>{
  const x=wipe(useCurrentFrame()+390);
  return <AbsoluteFill style={{clipPath:'polygon(0 0, '+(x+427.42)+'px 0, '+(x-427.42)+'px 100%, 0 100%)'}}>
    <SignOff/>
  </AbsoluteFill>;
};

export const Voltix = () => <AbsoluteFill style={{backgroundColor:'#090b0a'}}>
  <Packshot/>
  <Sequence name="Electric Lime" from={300} durationInFrames={90}><HeroTitle/></Sequence>
  <Sequence name="Unleash your energy" from={390} durationInFrames={60}><Lockup/></Sequence>
  <Sequence name="Refleksi kilat" from={383} durationInFrames={15}><LightCut/></Sequence>
</AbsoluteFill>;
