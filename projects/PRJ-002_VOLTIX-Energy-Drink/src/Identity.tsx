import {interpolate, useCurrentFrame} from 'remotion';

export const lime = '#C6FF00';
const white = '#F3F5F2';
const lettering = [
  'M0 0H28L39 66 51 0H79L55 100H23Z',
  'M98 0H147L159 12V87L146 100H97L84 87V14ZM112 24V76L115 79H128L131 76V24L128 21H115Z',
  'M169 0H197V77H232V100H169Z',
  'M218 0H292V23H269V100H241V23H218Z',
  'M301 0H329V100H301Z',
  'M336 0H368L382 28 397 0H430L401 47 377 47Z M391 53L426 100H393L378 73 362 100H330L359 53Z',
];
const emblem = 'M2 10H38L54 55 96 0H134L54 108Z M46 10H73L57 33Z';
const bolt = 'M66 43L95 37 42 101 59 60 35 66 84 6Z';
const skew = 'matrix(1 0 -0.17 1 17 0)';
const ease = {extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;

export function VMark({width}:{width:number}) {
  return <svg width={width} viewBox="0 0 136 110" fill={lime} aria-label="V"><path fillRule="evenodd" d={emblem}/></svg>;
}
export const Logo = ({width}:{width:number}) =>
  <svg width={width} viewBox="-1 -1 450 102" fill={white} aria-label="VOLTIX">
    <g transform={skew}>{lettering.map((d,i)=><path key={i} d={d} fillRule="evenodd" />)}</g>
  </svg>;

export const HeroTitle = () => {
  const f = useCurrentFrame();
  const show = interpolate(f, [0,13,71,81],[0,1,1,0],ease);
  return <div style={{position:'absolute',top:154,left:0,width:'100%',opacity:show,transform:'translateY('+((1-show)*50)+'px)',textAlign:'center'}}>
    <div style={{font:'900 52px Arial',color:white,letterSpacing:22,paddingLeft:22,marginBottom:14,transform:'skewX(-10deg)'}}>ELECTRIC</div>
    <svg width={574} viewBox="-1 -1 342 102" aria-label="LIME">
      <g fill={lime} transform={skew}>
        <path d="M0 0H28V77H65V100H0Z M74 0H102V100H74Z M113 100V0H148L168 53 188 0H223V100H197V44L176 100H160L139 44V100Z M234 0H310V21H262V39H303V59H262V79H310V100H234Z"/>
      </g>
    </svg>
  </div>;
};

export const SignOff = () => {
  const f=useCurrentFrame();
  const t=interpolate(f,[0,13],[0,1],ease);
  const read=interpolate(f,[4,12],[0,1],ease);
  return <div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',paddingBottom:55,
    opacity:Math.min(1,t*2),transform:'scale('+(1+.14*(1-t)**3-.018*f/60)+')'}}>
    <div style={{marginBottom:47,filter:'drop-shadow(0 0 46px #bdff001c)'}}><VMark width={172}/></div>
    <Logo width={846}/>
    <div style={{font:'italic 900 43px Arial',color:lime,letterSpacing:6.4,paddingLeft:6,marginTop:44,
      opacity:read,transform:'translateY('+17*(1-read)+'px)'}}>UNLEASH YOUR ENERGY.</div>
  </div>;
};

// Koordinat desain cetak dalam seperseribu jari-jari kaleng.
export function makeLabel() {
  const paper=document.createElement('canvas');
  paper.width=4096;
  paper.height=3584;
  const ctx=paper.getContext('2d')!;
  ctx.translate(paper.width/2,paper.height/2);
  ctx.scale(paper.width/(Math.PI*2000),paper.height/5300);
  const poly=(path:string,fill:string)=>{
    ctx.fillStyle=fill;
    ctx.fill(new Path2D(path),'evenodd');
  };
  const line=(x:number,y:number,X:number,Y:number,width:number,fill:string)=>{
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);
    ctx.strokeStyle=fill;ctx.lineWidth=width;ctx.stroke();
  };
  const type=(value:string,y:number,height:number,spacing:number,color:string,wide:number,italic=false)=>{
    ctx.save();
    ctx.font=(italic?'italic ':'')+'900 100px Arial';
    ctx.textBaseline='middle';
    const sizes=[...value].map(c=>ctx.measureText(c).width+spacing);
    const total=sizes.reduce((a,b)=>a+b,0)-spacing;
    ctx.translate(-wide/2,y);ctx.scale(wide/total,height/72);
    ctx.fillStyle=color;
    [...value].forEach((c,i)=>{ctx.fillText(c,0,0);ctx.translate(sizes[i],0);});
    ctx.restore();
  };
  ctx.fillStyle='#0c0f0e';ctx.fillRect(-3200,-2700,6400,5400);
  // Laminasi grafit dan pola cetak mikro.
  for(let i=-5700;i<5800;i+=28){
    line(i,-2700,i-2650,2700,8,'#171a18');
  }
  for(const side of [-1,1]){
    ctx.save();ctx.scale(side,1);
    poly('M520 -2290H2010L800 -830 1320 -990 810 -180 1020 -814 435 -601 1390 -2080Z','#242925');
    poly('M426 640L2020 -1250 1490 58 2780 -880 540 1730 1090 510Z','#252a22');
    for(let n=0;n<28;n++)line(420+22*n,-1950,1850+22*n,-2680,4,'#31352d');
    ctx.restore();
  }
  // Kilat membungkus kedua sisi dan menyatu di bagian depan.
  poly('M-3000 -2020L-2140 -2320 -1180 -1900 -1620 -760 -588 -1300 -1250 -401 -1020 -947 -1924 -158 -1410 -1643Z','#91be05');
  poly('M2500 -1960L854 -530 1250 -1250 720 -870 1470 -2130 1190 -1350 1800 -1780 1290 -1080Z',lime);
  poly('M-2760 700L-775 126 -1310 918 450 380 -167 980 1870 100 -600 1475 -84 814 -2020 1596 -1450 713Z','#54691c');
  poly('M-2650 623L-958 231 -1446 960 385 378 -156 929 2230 -228 -660 1382 -122 749 -1810 1428 -1340 569Z',lime);
  poly('M-2180 1710L-460 937 -810 1320 222 940 -1042 1725 -669 1194Z','#101310');
  for(let i=0;i<8;i++){
    line(-2100,1370+i*39,-790,912+i*29,5,'#0c0e08');
    line(630,821+i*41,2060,-56+i*40,5,lime);
  }
  for(let i=-2750;i<3000;i+=18){
    const y=2065+16*Math.sin(i/420);
    if(Math.abs(i)>485)line(i,y,i+18,y-52,8,'#394134');
  }
  for(let j=-2;j<=2;j++){
    line(-3200,-2255+j*11,3200,-2255+j*11,3,j===0?lime:'#464d33');
  }
  ctx.save();ctx.translate(-383,-1900);ctx.scale(5.65,6.1);
  poly(emblem,lime);ctx.restore();
  ctx.save();ctx.translate(-939,-974);ctx.scale(4.20,7.72);ctx.transform(1,0,-.17,1,17,0);
  lettering.forEach(d=>poly(d,white));ctx.restore();
  type('ENERGY DRINK',-5,103,22,white,1270,true);
  ctx.save();ctx.transform(1,0,-.18,1,0,0);ctx.translate(282,0);
  ctx.fillStyle=lime;ctx.fillRect(-700,1445,1400,240);
  ctx.restore();
  type('ELECTRIC LIME',1571,117,4,'#090b0a',1185);
  type('330 ML',1945,101,12,white,488);
  for(const x of [-1,1]){
    line(x*319,1935,x*539,1935,5,'#a1ac97');
    ctx.save();ctx.translate(x*1590,-200);ctx.rotate(-Math.PI/2);
    type('V O L T I X',0,106,9,'#d2d8be',890);
    ctx.restore();
  }
  ctx.save();ctx.translate(2250,350);ctx.scale(6.6,9.8);poly(bolt,'#b9f107');ctx.restore();
  ctx.save();ctx.translate(-2660,-950);ctx.scale(6,10);poly(bolt,lime);ctx.restore();
  return paper;
}
