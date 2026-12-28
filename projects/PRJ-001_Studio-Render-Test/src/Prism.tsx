import {useThree, type RootState} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';

// Pantulan panel studio. Tekstur HDR dihitung lokal, tanpa foto atau berkas HDRI.
const studioLight = () => {
  const w = 256, h = 128;
  const pixels = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = x / w, v = y / h;
      const panel = (cx: number, cy: number, sx: number, sy: number) =>
        Math.exp(-(((u - cx) / sx) ** 4 + ((v - cy) / sy) ** 4));
      const white = 2.2 * panel(.63,.72,.16,.05) + 2.2 * panel(.88,.45,.017,.28)
        + 1.9 * panel(.32,.36,.044,.22) + 1.35 * panel(.14,.82,.12,.03);
      const rim = 4 * panel(.55,.32,.028,.19) + 2 * panel(.8,.12,.16,.06);
      const glow = .09 + .25 * Math.sin(8 * Math.PI * u) ** 10;
      pixels.set([white + glow * .3, white + rim * .8 + glow * .72, white * 1.05 + rim + glow, 1], 4 * (y*w+x));
    }
  }
  const env = new THREE.DataTexture(pixels, w, h, THREE.RGBAFormat, THREE.FloatType);
  env.mapping = THREE.EquirectangularReflectionMapping;
  env.needsUpdate = true;
  return env;
};

// Masing-masing lapisan memiliki lubang dan sisi dalam, dengan bevel di kedua muka.
const ring = (outer: number, inner: number, depth: number, bevel: number) => {
  const outline = (path: THREE.Path, radius: number) => {
    const points = [0, 1, 2].map((i) => new THREE.Vector2(
      radius * Math.sin((i * Math.PI * 2) / 3), radius * Math.cos((i * Math.PI * 2) / 3),
    ));
    points.forEach((p, i) => {
      const a = p.clone().lerp(points[(i+2)%3], .156);
      const b = p.clone().lerp(points[(i+1)%3], .156);
      if (i === 0) path.moveTo(a.x, a.y);
      else path.lineTo(a.x, a.y);
      path.quadraticCurveTo(p.x, p.y, b.x, b.y);
    });
    path.closePath();
  };
  const shape = new THREE.Shape();
  outline(shape, outer);
  const hole = new THREE.Path();
  outline(hole, inner);
  shape.holes.push(hole);
  const part = new THREE.ExtrudeGeometry(shape, {
    depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 6, curveSegments: 24,
  });
  return part.translate(0, 0, -depth / 2);
};

const Sculpture = ({t}: {t: number}) => {
  const {camera} = useThree();
  const envMap = useMemo(studioLight, []);
  const plate = useMemo(() => ring(1.48, 1.065, .09, .034), []);
  const light = useMemo(() => ring(1.406, 1.376, .007, .002), []);
  const core = useMemo(() => ring(1.305, 1.245, .014, .004), []);
  useLayoutEffect(() => {
    camera.position.set(.55 * Math.sin(Math.PI * (t - .45)), .28 * Math.cos(t * Math.PI), 8.65 - .94 * Math.sin(t * Math.PI));
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
  }, [camera, t]);

  return <>
    <ambientLight intensity={.35}/>
    <directionalLight position={[-3, 5, 6]} intensity={2.4} color="#e8fbff"/>
    <directionalLight position={[3, -2, -3]} intensity={3.5} color="#36ffe8"/>
    <group scale={.81} rotation={[.45 * Math.cos(t * Math.PI * 1.48), -1.06 + 1.91*t, -.37 + 1.16*t]}>
      {Array.from({length: 7}, (_, i) => {
        const z = (3 - i) * (.205 + .048 * Math.sin(t * Math.PI));
        const twist = (i - 3) * (.06 + .195 * Math.sin(t * Math.PI));
        return <group key={i} position={[0, 0, z]} rotation={[0,0,twist]}>
          <mesh geometry={plate}>
            <meshStandardMaterial envMap={envMap} envMapIntensity={.93}
              color={i === 0 || i === 6 ? '#95b5c7' : '#4d6b78'}
              metalness={.94} roughness={i === 0 ? .21 : .27}/>
          </mesh>
          <mesh geometry={light} position={[0, 0, .081]}>
            <meshBasicMaterial color={i%2 ? '#1ed6cc' : '#a4fff3'} toneMapped={false}/>
          </mesh>
          {i < 6 && <mesh geometry={core} position={[0, 0, -.101]}>
            <meshStandardMaterial color="#15dec5" emissive="#00e7c4" emissiveIntensity={1.6}/>
          </mesh>}
        </group>;
      })}
    </group>
  </>;
};

const reportRenderer = ({gl}: RootState) => {
  const context = gl.getContext();
  const ext = context.getExtension('WEBGL_debug_renderer_info');
  const name = context.getParameter(ext?.UNMASKED_RENDERER_WEBGL ?? context.RENDERER);
  console.info('Studio WebGL:', name, context.getParameter(context.VERSION));
};

export const Prism = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const end = 2.5 * fps - 1;
  const t = interpolate(frame, [0, end], [0, 1], {easing: Easing.bezier(.33,.17,.68,.94)});
  return <AbsoluteFill style={{
    opacity: interpolate(frame, [0,7,end-6,end], [.12,1,1,.08]),
    scale: interpolate(frame, [0,10,end-8,end], [.8,1,1,.73], {easing:Easing.inOut(Easing.quad)}),
  }}>
    <ThreeCanvas width={width} height={height} camera={{fov:39, near:.1, far:40, position:[0,0,8.65]}}
      gl={{antialias:true, alpha:true, powerPreference:'high-performance'}} onCreated={reportRenderer}>
      <Sculpture t={t}/>
    </ThreeCanvas>
  </AbsoluteFill>;
};
