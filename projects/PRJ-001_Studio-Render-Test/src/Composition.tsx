import {AbsoluteFill, Easing, Img, Sequence, Track, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import orbit from '../assets/orbit.svg';
import {Prism} from './Prism';

const mint = '#74ffdf';
const clamp = {extrapolateLeft:'clamp', extrapolateRight:'clamp'} as const;
const ease = {...clamp, easing:Easing.bezier(.19,.85,.34,1)};

// Huruf geometris dengan lebar yang disesuaikan per karakter.
const letters: Record<string, [number, string]> = {
  S: [78,'M73 10H28C2 10 2 49 28 49H51C78 49 78 90 51 90H5'],
  T: [78,'M0 10H78M39 10V97'],
  U: [80,'M7 3V57Q7 91 40 91T73 57V3'],
  D: [83,'M8 90V10H37Q76 10 76 50T37 90Z'],
  I: [16,'M8 3V97'],
  O: [89,'M44.5 9C71 9 82 22 82 50S71 91 44.5 91 7 78 7 50 18 9 44.5 9Z'],
  A: [94,'M7 96L44 10H50L87 96M26 66H68'],
  Y: [88,'M6 6L44 53 82 6M44 53V97'],
  E: [72,'M70 10H8V90H70M8 49H62'],
  M: [102,'M8 97V10H14L51 65 88 10H94V97'],
  R: [81,'M8 97V10H47C81 10 81 55 47 55H9M44 55L76 96'],
  ' ': [22,''],
};

const Word = ({text, width, delay=0}: {text:string; width:number; delay?:number}) => {
  const frame = useCurrentFrame();
  const total = [...text].reduce((w,c) => w + letters[c][0] + 18, -18);
  let x = 0;
  return <svg role="img" aria-label={text} width={width} viewBox={`-8 -8 ${total+16} 116`} fill="none" strokeWidth={14}>
    {[...text].map((c,i) => {
      const [w,d] = letters[c];
      const start = x;
      x += w + 18;
      const progress = interpolate(frame - delay - i*.62, [-1,10], [0,1], ease);
      return <path key={i} d={d} stroke={text==='READY' || i>=7 ? mint : '#f2f7fa'}
        opacity={progress} transform={`translate(${start} ${32*(1-progress)})`}/>;
    })}
  </svg>;
};

const Field = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pulse = interpolate(frame,[0,1.23*fps,1.5*fps,1.9*fps,3.72*fps,4*fps,4.45*fps],[.16,.2,1,.34,.29,1,.17],clamp);
  const angle = interpolate(frame,[0,45,119,150],[-18,12,71,87]);
  return <AbsoluteFill style={{background:'radial-gradient(ellipse at 52% 47%, #0d2330 0%, #060e18 44%, #03060d 78%)',alignItems:'center',justifyContent:'center'}}>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 36% 42%, #04baae77, transparent 48%)',opacity:pulse}}/>
    <div style={{position:'absolute',height:1,width:960,background:'linear-gradient(90deg,transparent,#5eefd86b,transparent)',opacity:.25 + pulse*.55}}/>
    <Img src={orbit} width={1030} style={{rotate:`${angle}deg`, opacity:.72, scale:1.03 + pulse*.07}}/>
    <svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{position:'absolute'}}>
      {[1,-1].map(side => <g key={side} transform={`translate(540 960) scale(${side} ${side})`}>
        <path d="M-440 -753v26m-13 -13h26M440 -753v26m-13 -13h26M0 -713v141" stroke="#b1dae2" opacity=".34" strokeWidth="1.4"/>
        {[-2,-1,0,1,2].map((i)=><rect key={i} x={i*15-3} y={-740-(i===0?9:4)} width={6} height={i===0?18:8} rx={2}
          fill={mint} opacity={1-Math.abs(i)*.34}/>)}
        <circle r={3.5} cy={-548+16*pulse} fill={mint}/>
        <g transform={`rotate(${-angle*1.3})`}>
          <circle r={4} cy={-467} fill="#a5fff1"/>
          <circle r={10} cy={-467} stroke={mint} opacity=".34" fill="none"/>
        </g>
      </g>)}
    </svg>
    <div style={{position:'absolute',width:1000,height:440,opacity:pulse**3,
      background:'radial-gradient(ellipse closest-side,#e4fffc 0%,#37ffdacc 2%,#13e5da44 13%, transparent 95%)',
      scale:`1 ${.07 + .15 * (1-pulse)}`}}/>
  </AbsoluteFill>;
};

const Opening = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{alignItems:'center',justifyContent:'center',
    opacity:interpolate(frame,[36,44],[1,0],clamp),
    scale:interpolate(frame,[0,35,44],[.88,1,.84],ease)}}>
    <Word text="STUDIO AI" width={858}/>
    <div style={{position:'absolute',top:1100,display:'flex',gap:12}}>
      {[0,1,2].map(i=><div key={i} style={{width:40,height:6,background:mint,
        transform:'skewX(-32deg)',opacity:interpolate(frame,[6+i*2,15+i*2],[0,1-i*.32],ease)}}/>)}
    </div>
  </AbsoluteFill>;
};

const Closing = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{alignItems:'center',justifyContent:'center',gap:16,scale:interpolate(frame,[0,29],[.92,1],ease)}}>
    <Word text="SYSTEM" width={696}/>
    <Word text="READY" width={696} delay={2}/>
    <div style={{position:'absolute',top:1190,height:5,borderRadius:4,background:mint,boxShadow:'0 0 25px #38ffe0aa',
      width:interpolate(frame,[5,21],[0,128],ease)}}/>
  </AbsoluteFill>;
};

export const StudioRenderTest = () => {
  const {fps} = useVideoConfig();
  return <AbsoluteFill>
    <Field/>
    <Track name="Adegan">
      <Sequence from={0} durationInFrames={1.5*fps} name="STUDIO AI"><Opening/></Sequence>
      <Sequence from={1.5*fps} durationInFrames={2.5*fps} name="Prisma"><Prism/></Sequence>
      <Sequence from={4*fps} durationInFrames={fps} name="SYSTEM READY"><Closing/></Sequence>
    </Track>
  </AbsoluteFill>;
};
